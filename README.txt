Muhammad Zuhair - personal website
===================================

Static website (HTML, CSS, JavaScript). No WordPress, PHP or database needed.

PAGES
Home, About, Services (+ 8 service pages), Portfolio, Process, Contact, Blog.

HOW TO PREVIEW
Run a small local server in this folder, for example:
    python -m http.server 8000
then open http://localhost:8000/

HOW TO HOST
Upload the folder contents to any static host (GitHub Pages, Netlify, cPanel public_html).
All paths are relative, so it also works in a sub-folder.

CONTACT FORM
There is no server, so the form opens the visitor's email app addressed to
a2zitcenter@gmail.com. To change the address, add data-mailto="you@example.com"
to the <form data-contact-form> tag in contact/index.html. To use a form service
(Formspree, Web3Forms), set "ajax" in the `var IK = {...}` line of each page to
the service's endpoint.

FILES
- wp-content/themes/zuhair/assets/   theme CSS, JS, fonts, images, videos
- wp-content/uploads/                 portfolio screenshots and icons
