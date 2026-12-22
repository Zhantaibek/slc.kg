import type { SupplierTable } from '@/content/suppliers';

/** WordPress esc_url for the links in the data: only http(s), mailto, tel and relative URLs survive. */
const safeUrl = (u: string) => (/^\s*(https?:|mailto:|tel:|\/|#)/i.test(u) ? u.trim() : u.trim() === '' ? '' : `http://${u.trim()}`);

/** Supplier registry (plugin "suppliers-tables", shortcode [suppliers_table]), markup as the plugin printed it. */
export function SuppliersTable({ table }: { table: SupplierTable }) {
  const h = table.headers;
  return (
    <table className="suppliers-table">
      <thead>
        <tr>
          <th>{h.name}</th>
          <th>{h.description}</th>
          <th>{h.phone}</th>
          <th>{h.link}</th>
        </tr>
      </thead>
      <tbody>
        {table.rows.map((r, i) => (
          <tr key={i}>
            <td data-label={h.name}>{r.name}</td>
            <td data-label={h.description}>{r.description}</td>
            <td data-label={h.phone}>
              <a href={`tel:${r.phone}`}>{r.phone}</a>
            </td>
            <td data-label={h.link}>
              {'\n            '}
              <a href={safeUrl(r.link)} className="supplier-link" target="_blank" aria-label="Открыть ссылку">
                {'\n                '}
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                  {'\n                    '}
                  <path
                    fillRule="evenodd"
                    d="M6 3a1 1 0 0 1 1.707-.707l5 5a1 1 0 0 1 0 1.414l-5 5A1 1 0 0 1 6 13.293L10.293 9H2a1 1 0 0 1 0-2h8.293L6 3.707A1 1 0 0 1 6 3z"
                  />
                  {'\n                '}
                </svg>
                {'\n            '}
              </a>
              {'\n        '}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
