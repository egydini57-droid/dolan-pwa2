export default function Card({ className = '', as: Element = 'section', children, ...props }) {
  return <Element className={`card ${className}`.trim()} {...props}>{children}</Element>;
}
