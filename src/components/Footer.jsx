function Footer() {
  return (
    <footer className="border-t border-line py-8 dark:border-line-dark">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p className="font-display text-sm font-medium text-ink dark:text-ink-dark">
          © GET
        </p>
        <button
          type="button"
          className="text-left text-sm text-muted transition-colors hover:text-accent dark:text-muted-dark"
          onClick={() =>
            window.open("https://github.com/kalisurf3r/GET-frontend", "_blank")
          }
        >
          Source on GitHub
        </button>
      </div>
    </footer>
  );
}

export default Footer;
