import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within, waitFor, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';

const T = { timeout: 8000 };
const go = (path) => window.history.pushState({}, '', path);
// Always unmount the previous app first: two live apps in one test would duplicate every element
const mount = (path = '/') => { cleanup(); go(path); return render(<App />); };
const email = `ui${Date.now()}@test.dev`;

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196, 137]);
const pngFile = (name = 'photo.png') => new File([PNG], name, { type: 'image/png' });

beforeEach(() => localStorage.clear());

const API = 'http://127.0.0.1:5055/api';

const login = async (user, addr, pw = 'Demo@1234') => {
  await user.type(await screen.findByLabelText(/^email/i), addr);
  await user.type(screen.getByLabelText(/^password/i), pw);
  await user.click(screen.getByRole('button', { name: /^log in$/i }));
};

// Signed-in state for tests that are about the marketplace, not the login form:
// gets a real JWT from the real API and stores it exactly like the app does.
const signIn = async (addr = 'aarav@campuscart.dev', pw = 'Demo@1234') => {
  const res = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: addr, password: pw }) });
  const data = await res.json();
  if (!data.token) throw new Error(`login failed for ${addr}`);
  localStorage.setItem('campuscart_token', data.token);
};
const signedIn = () => screen.findByRole('button', { name: /account menu/i }, T);

describe('authentication-first entry', () => {
  it('a guest opening / sees the login screen, not the marketplace', async () => {
    mount('/');
    expect(await screen.findByRole('heading', { name: /welcome back/i }, T)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
    expect(screen.getByRole('link', { name: /sign up/i })).toBeInTheDocument();
    expect(screen.queryByText('Featured listings')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /account menu/i })).not.toBeInTheDocument();
  });

  it('switches between login and sign-up and toggles password visibility', async () => {
    const user = userEvent.setup();
    mount('/login');
    const pw = await screen.findByLabelText(/^password/i);
    expect(pw).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(pw).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('link', { name: /sign up/i }));
    expect(await screen.findByRole('heading', { name: /create your account/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/register');
  });

  it('a guest opening a product link logs in and is returned to that product', async () => {
    const user = userEvent.setup();
    const list = await (await fetch(`${API}/products?q=Hero%20Sprint`)).json();
    const id = list.items[0]._id;
    mount(`/products/${id}`);
    expect(await screen.findByRole('heading', { name: /welcome back/i }, T)).toBeInTheDocument();
    expect(screen.getByText(/to continue to the page you opened/i)).toBeInTheDocument();
    await login(user, 'aarav@campuscart.dev');
    expect(await screen.findByRole('heading', { name: 'Hero Sprint 21-Speed Cycle' }, T)).toBeInTheDocument();
    expect(window.location.pathname).toBe(`/products/${id}`);
  });

  it('an invalid stored token sends the person to login with a session-ended notice', async () => {
    localStorage.setItem('campuscart_token', 'not-a-real-token');
    mount('/browse');
    expect(await screen.findByText(/your session has ended/i, {}, T)).toBeInTheDocument();
    expect(localStorage.getItem('campuscart_token')).toBeNull();
  });
});

describe('marketplace (signed in)', () => {
  beforeEach(() => signIn());

  it('home page shows seeded listings, categories and hero search', async () => {
    mount('/');
    expect(await screen.findByRole('heading', { name: /everything your campus needs/i }, T)).toBeInTheDocument();
    expect((await screen.findAllByText('Casio fx-991EX ClassWiz Calculator', {}, T)).length).toBeGreaterThan(0);
    expect(screen.getByText('Featured listings')).toBeInTheDocument();
    expect(screen.getAllByText('Textbooks').length).toBeGreaterThan(0);
  });

  it('browse: backend search, category filter and price sorting via the URL', async () => {
    const user = userEvent.setup();
    mount('/browse?q=calculator');
    expect(await screen.findByText(/results for "calculator"/i)).toBeInTheDocument();
    await screen.findByText('Casio fx-991EX ClassWiz Calculator', {}, T);
    expect(screen.queryByText('Hero Sprint 21-Speed Cycle')).not.toBeInTheDocument();

    await user.click(screen.getAllByLabelText('Cycles')[0]); // filter replaces the search? only category changes, q stays
    expect(await screen.findByText(/no items match/i, {}, T)).toBeInTheDocument();
  });

  it('browse: sorting by price low to high orders the cards', async () => {
    const user = userEvent.setup();
    mount('/browse?category=Textbooks');
    await screen.findByText('Engineering Mathematics - H.K. Dass', {}, T);
    await user.selectOptions(screen.getByLabelText('Sort by'), 'price_asc');
    await waitFor(() => {
      // read the price from each product card only (filter presets also contain ₹)
      const cards = screen.getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('/products/'));
      const prices = cards.map((c) => Number(within(c).getByText(/^₹/).textContent.replace(/[^\d]/g, '')));
      expect(prices.length).toBeGreaterThan(1);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    }, T);
  });

  it('product details page shows seller, price, similar items and contact details', async () => {
    const user = userEvent.setup();
    mount('/browse?q=Hero%20Sprint');
    await user.click(await screen.findByText('Hero Sprint 21-Speed Cycle', {}, T));
    expect(await screen.findByRole('heading', { name: 'Hero Sprint 21-Speed Cycle' }, T)).toBeInTheDocument();
    expect(screen.getAllByText(/Riya Sharma/).length).toBeGreaterThan(0);
    expect(await screen.findByText('Similar items', {}, T)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /contact seller/i }));
    expect(await screen.findByRole('link', { name: /chat on whatsapp/i }, T)).toBeInTheDocument();
  });

  it('unknown listing id shows a friendly error state', async () => {
    mount('/products/64b7f0c2a1b2c3d4e5f60718');
    expect(await screen.findByText(/does not exist or was removed/i, {}, T)).toBeInTheDocument();
  });

  it('unknown route shows the 404 page', async () => {
    mount('/definitely-not-here');
    expect(await screen.findByRole('heading', { name: /page not found/i }, T)).toBeInTheDocument();
  });
});

describe('authentication and route protection', () => {
  it('protected routes redirect guests to login', async () => {
    for (const path of ['/dashboard', '/browse', '/wishlist', '/sell']) {
      mount(path);
      expect(await screen.findByRole('heading', { name: /welcome back/i }, T)).toBeInTheDocument();
      expect(window.location.pathname).toBe('/login');
    }
  });

  it('a signed-in person opening /login goes straight to the marketplace', async () => {
    await signIn();
    mount('/login');
    expect(await screen.findByRole('heading', { name: /everything your campus needs/i }, T)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });

  it('login shows server errors for bad credentials', async () => {
    const user = userEvent.setup();
    mount('/login');
    await login(user, 'aarav@campuscart.dev', 'wrongpass123');
    expect(await screen.findByText(/invalid email or password/i, {}, T)).toBeInTheDocument();
  });

  it('register validates client-side then creates an account and lands on the marketplace', async () => {
    const user = userEvent.setup();
    mount('/register');
    await user.click(await screen.findByRole('button', { name: /create account/i }));
    expect(await screen.findByText(/enter your full name/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/full name/i), 'Test Student');
    await user.type(screen.getByLabelText(/^email/i), email);
    await user.type(screen.getByLabelText(/^password/i), 'Passw0rdOK');
    await user.type(screen.getByLabelText(/college name/i), 'TCET Mumbai');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByRole('heading', { name: /everything your campus needs/i }, T)).toBeInTheDocument();
    expect(localStorage.getItem('campuscart_token')).toBeTruthy();
    mount('/dashboard');
    expect(await screen.findByRole('heading', { name: /hi, test/i }, T)).toBeInTheDocument();
    expect(await screen.findByText('Total listings')).toBeInTheDocument();
  });

  it('session survives a page reload and logout clears it', async () => {
    const user = userEvent.setup();
    mount('/login');
    await login(user, email, 'Passw0rdOK');
    await signedIn();
    mount('/dashboard'); // simulates reload: token restored from storage and verified by the API
    expect(await screen.findByRole('heading', { name: /hi, test/i }, T)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /account menu/i }));
    await user.click(screen.getByRole('menuitem', { name: /log out/i }));
    expect(localStorage.getItem('campuscart_token')).toBeNull();
    expect(await screen.findByRole('heading', { name: /welcome back/i }, T)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
    expect(screen.queryByText(/to continue to the page you opened/i)).not.toBeInTheDocument();
  });
});


describe('seller journey: create, edit, wishlist, contact, sold, delete', () => {
  it('logged-in user creates a listing with image upload', async () => {
    const user = userEvent.setup();
    mount('/login');
    await login(user, email, 'Passw0rdOK');
    await signedIn();

    mount('/sell');
    expect(await screen.findByRole('heading', { name: /sell an item/i }, T)).toBeInTheDocument();

    // validation: empty submit
    await user.click(screen.getByRole('button', { name: /publish listing/i }));
    expect(await screen.findByText(/add at least one photo/i)).toBeInTheDocument();

    // invalid file type is rejected client-side
    // applyAccept:false simulates a user bypassing the file picker's accept filter (e.g. drag and drop)
    await userEvent.setup({ applyAccept: false }).upload(screen.getByTestId('image-input'), new File(['x'], 'doc.pdf', { type: 'application/pdf' }));
    expect(await screen.findByText(/not a jpg, png or webp/i)).toBeInTheDocument();

    await user.upload(screen.getByTestId('image-input'), pngFile());
    expect(await screen.findByAltText(/preview of photo\.png/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/^title/i), 'UI Test Scientific Calculator');
    await user.type(screen.getByLabelText(/^description/i), 'Created by the automated UI test, works perfectly.');
    await user.type(screen.getByLabelText(/price/i), '777');
    await user.selectOptions(screen.getByLabelText(/^category/i), 'Calculators');
    await user.selectOptions(screen.getByLabelText(/^condition/i), 'Good');
    await user.click(screen.getByRole('button', { name: /publish listing/i }));

    expect(await screen.findByRole('heading', { name: 'UI Test Scientific Calculator' }, { timeout: 15000 })).toBeInTheDocument();
    expect(screen.getByText('₹777')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /edit listing/i })).toBeInTheDocument(); // owner view
    expect(screen.queryByRole('button', { name: /contact seller/i })).not.toBeInTheDocument();
  });

  it('owner edits the listing from the dashboard', async () => {
    const user = userEvent.setup();
    mount('/login');
    await login(user, email, 'Passw0rdOK');
    await signedIn();
    mount('/dashboard?tab=listings');
    await user.click(await screen.findByRole('link', { name: /edit/i }, T));
    const title = await screen.findByLabelText(/^title/i, {}, T);
    await user.clear(title);
    await user.type(title, 'UI Test Calculator (edited)');
    await user.click(screen.getByRole('button', { name: /save changes/i }));
    expect(await screen.findByRole('heading', { name: 'UI Test Calculator (edited)' }, T)).toBeInTheDocument();
  });

  it('buyer can wishlist, see it in the dashboard, and contact a seller via WhatsApp', async () => {
    const user = userEvent.setup();
    mount('/login');
    await login(user, 'kabir@campuscart.dev');
    await signedIn();

    mount('/browse?q=Raspberry');
    const card = (await screen.findByText(/Raspberry Pi 4/, {}, T)).closest('a');
    await user.click(within(card).getByRole('button', { name: /add to wishlist/i }));
    expect(await screen.findByText(/saved to wishlist/i, {}, T)).toBeInTheDocument();
    await waitFor(() => expect(within(card).getByRole('button', { name: /remove from wishlist/i })).toBeInTheDocument(), T);

    mount('/dashboard?tab=wishlist');
    expect(await screen.findByText(/Raspberry Pi 4/, {}, T)).toBeInTheDocument();

    mount('/browse?q=Raspberry');
    await user.click(await screen.findByText(/Raspberry Pi 4/, {}, T));
    await user.click(await screen.findByRole('button', { name: /contact seller/i }, T));
    const wa = await screen.findByRole('link', { name: /chat on whatsapp/i }, T);
    expect(wa.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/919876543210/);
  });

  it('seller marks a listing as sold through the confirmation dialog, then deletes it', async () => {
    const user = userEvent.setup();
    mount('/login');
    await login(user, email, 'Passw0rdOK');
    await signedIn();
    mount('/dashboard?tab=listings');

    await user.click(await screen.findByRole('button', { name: /mark sold/i }, T));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /mark as sold/i }));
    expect(await screen.findByText(/marked as sold/i, {}, T)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: /relist/i })).toBeInTheDocument(), T);

    await user.click(screen.getByRole('button', { name: /delete ui test calculator/i }));
    const confirm = await screen.findByRole('dialog');
    await user.click(within(confirm).getByRole('button', { name: /^delete$/i }));
    expect(await screen.findByText(/listing deleted/i, {}, T)).toBeInTheDocument();
    expect(await screen.findByText(/you have no listings yet/i, {}, T)).toBeInTheDocument();
  });
});
