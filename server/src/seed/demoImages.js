// Product photos for the 24 demo listings, keyed by the exact demo title.
// All photos come from Unsplash (https://unsplash.com/license: free to use, no attribution required)
// and are direct image URLs on images.unsplash.com, not web pages. Each listing gets a photo that
// matches what it is, and no photo is reused across listings.
// Real listings never use this file: their photos are uploaded to Cloudinary.

const unsplash = (id) => ({ url: `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80` });

export const DEMO_IMAGES = {
  'Engineering Mathematics - H.K. Dass': [unsplash('1509228468518-180dd4864904'), unsplash('1725869973689-425c74f79a48')],
  'Casio fx-991EX ClassWiz Calculator': [unsplash('1574607383077-47ddc2dc51c4'), unsplash('1648201637025-1c77b9be3013')],
  'Hero Sprint 21-Speed Cycle': [unsplash('1577106901574-4629d3108efc'), unsplash('1605235185951-1c159c0c9a57')],
  'Dell Inspiron 15 (i5, 8GB, 512GB SSD)': [unsplash('1588872657578-7efd1f1555ed'), unsplash('1593642702821-c8da6771f0c6')],
  'Foldable Study Table': [unsplash('1761323612470-b8de857169e1')],
  'Arduino Uno Starter Kit': [unsplash('1553406830-ef2513450d76'), unsplash('1577962144759-8dec6b55c952')],
  'Data Structures using C - Reema Thareja': [unsplash('1516979187457-637abb4f9353')],
  'Boat Rockerz 450 Headphones': [unsplash('1505740420928-5e560c06d30e')],
  'Drafter & Drawing Kit (Mini)': [unsplash('1501516069922-a9982bd6f3bd')],
  'Electric Kettle 1.5L': [unsplash('1594213114663-d94db9b17125')],
  'Mattress Single Bed (Foam)': [unsplash('1647376036543-f9f543601a1d')],
  'Logitech M331 Silent Mouse': [unsplash('1527864550417-7fd91fc51a46')],
  'Digital Electronics - Morris Mano': [unsplash('1532543307581-8b01a7ff954f')],
  'Ergonomic Office Chair': [unsplash('1518455027359-f3f8164ba6bd')],
  'Lab Coat (Size M)': [unsplash('1581093577421-f561a654a353')],
  'Scientific Calculator Casio fx-82MS': [unsplash('1625225233840-695456021cde')],
  'Raspberry Pi 4 (4GB) with Case': [unsplash('1631553127988-36343ac5bb0c')],
  'Firefox Bike Helmet': [unsplash('1596731530340-64945278d9f6')],
  'Operating System Concepts - Galvin': [unsplash('1599488059863-ac95a7f49193')],
  'Whiteboard with Markers (2x3 ft)': [unsplash('1607703703674-df96af81dffa')],
  'Bajaj Table Fan': [unsplash('1565151443833-29bf2ba5dd8d')],
  'Mechanical Keyboard (Blue Switches)': [unsplash('1618384887929-16ec33fab9ef')],
  'Engineering Graphics Sheets (A2 pack)': [unsplash('1470790376778-a9fbc86d70e2')],
  'Philips Bluetooth Speaker': [unsplash('1589003077984-894e133dabab')],
};

// Demo listings created by older versions of the seed script used random picsum.photos images.
export const isOldDemoImage = (img) => typeof img?.url === 'string' && img.url.startsWith('https://picsum.photos/') && !img.publicId;
