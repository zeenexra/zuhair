Imzuhair LLC website - static copy of the original design
==========================================================

Based on: https://mediumblue-guanaco-490222.hostingersite.com/ (copied 16 December 2026)
Design: identical to the original (dark, gold, Playfair Display + Inter).

WHAT'S CHANGED FROM THE ORIGINAL
- Name: Zuhair everywhere (hero "I'M ZUHAIR", logo "ZUHAIR" with "MZ" monogram, no LLC); browser title "Muhammad Zuhair | Web Developer and Graphic Designer in Lahore", founder of
  A2Z IT Center and Nexra. Phone 0340 5336301, email a2zitcenter@gmail.com.
- Location: Lahore, Pakistan (city only, no office address); the contact map shows Lahore.
- Stats: 15+ websites delivered and 8+ years experience (since 2018). Client reviews section removed until real reviews are available.
- Projects: Sheher Saaz and Hub of Networks added first on the homepage and Portfolio page.
- Photos: all of Kashi's photos are replaced with Zuhair's. The hero cut-out stands in the
  same spot and size as Kashi's, and the hidden layer revealed by the cursor shows Zuhair too.
  The two "hello" videos use Zuhair's new video (loops forward and back).
- Wording: all body text rewritten in plain, natural language (same facts, same layout).
- Contact form: the original sends through WordPress. Here it opens the visitor's email app
  addressed to a2zitcenter@gmail.com. To change the address, add data-mailto="you@example.com"
  to the <form data-contact-form> tag in contact/index.html, or set "ajax" in the
  `var IK = {...}` line of each page to a form service endpoint (Formspree, Web3Forms...).
- WordPress-only extras removed (shortlinks, emoji loader, oEmbed/REST links).

HOW TO HOST
Upload the contents of this folder to any web host (public_html). No WordPress or database
needed; all paths are relative, so it also works in a sub-folder.
To preview locally:  python -m http.server 8000   then open http://localhost:8000/
