import React from 'react'

const Footer = () => {
  return (
    <footer >
        <div className="mt-10 border-t pt-8 text-center mb-4">
            <p className="text-sm text-muted-foreground">
                © {new Date().getFullYear()} Powered by JESA Digital Transformation.
            </p>
        </div>
    </footer>
  )
}

export default Footer