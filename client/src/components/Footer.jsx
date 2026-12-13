export default function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-ink/60">
        © {new Date().getFullYear()} ShopSphere. Free shipping on orders over $100.
      </div>
    </footer>
  );
}
