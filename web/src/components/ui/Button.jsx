export default function Button({ variant = '', className = '', type = 'button', children, ...props }) {
  const styles = { primary: 'btn--yellow', secondary: 'btn--ghost', blue: 'btn--blue', danger: 'btn--red' };
  return <button type={type} className={`btn ${styles[variant] || ''} ${className}`.trim()} {...props}>{children}</button>;
}
