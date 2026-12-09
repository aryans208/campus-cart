// Parse ?page and ?limit safely: never trust the client with unbounded page sizes
export const getPagination = (query, { defaultLimit = 12, maxLimit = 24 } = {}) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || defaultLimit, 1), maxLimit);
  return { page, limit, skip: (page - 1) * limit };
};

export const buildPaginationMeta = ({ page, limit, total }) => {
  const pages = Math.max(Math.ceil(total / limit), 1);
  return { page, limit, total, pages, hasNext: page < pages, hasPrev: page > 1 };
};
