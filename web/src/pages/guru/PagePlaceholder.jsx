export default function PagePlaceholder({ title, description = 'Halaman ini siap dihubungkan ke fitur DOLAN.' }) {
  return <section className="page-placeholder"><p>DOLAN · Dashboard guru</p><h1>{title}</h1><p>{description}</p></section>;
}
