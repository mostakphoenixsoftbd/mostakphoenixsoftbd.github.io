# Mostak Ahmed: personal website

Plain HTML, CSS and JavaScript. No build step, hosted on GitHub Pages.

## Update content
Edit `js/content.js` (text, news, publications, projects, resume, links).

- Photo: add `images/photo.jpg`, then set `photo: "images/photo.jpg"`.
- Contact form: set `formEndpoint` to a form service URL. While empty, it opens the visitor's email app.
- Colours: the `:root` block at the top of `css/style.css`.

## Preview
Open `index.html` in a browser.

## Publish
```
git add -A
git commit -m "Update content"
git push
```
The live site updates a few minutes after the push.
