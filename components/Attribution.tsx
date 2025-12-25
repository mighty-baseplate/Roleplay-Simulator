'use client'

export function Attribution() {
  return (
    <footer className="fixed bottom-2 right-4 z-50">
      <a 
        href="https://github.com/mighty-baseplate" 
        target="_blank" 
        rel="noopener noreferrer"
        className="text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors duration-200 bg-background/80 backdrop-blur-sm px-2 py-1 rounded-md border border-border/30 hover:border-border/60"
        title="View more projects by mighty-baseplate"
      >
        Made by mighty-baseplate ⚡
      </a>
    </footer>
  )
}