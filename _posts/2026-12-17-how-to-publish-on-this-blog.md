---
title: "Sample post: how to publish on this blog"
date: 2026-12-17
categories: [Sample]
excerpt: "A short sample showing how writing appears on the home page and in the archive. Delete this file when you publish your first real tutorial."
---
This is a sample post. It exists so you can see how writing looks on the site. Delete the file when you publish your first real post, and the home page and archive update on their own.

## Where posts live

Every post is a text file in the `_posts` folder. The file name starts with the date, then a short title with dashes:

```
_posts/2027-01-15-my-first-tutorial.md
```

## What goes at the top

Each post starts with a small block of settings. The title and date are required. Categories add a label and a filter on the Writing page.

```yaml
---
title: "How to reset a locked account"
date: 2027-01-15
categories: [Tutorials]
excerpt: "One or two sentences shown on the home page."
---
```

## Formatting you can use

- **Headings** with `##` and `###`
- Lists, links and images
- Code blocks, each with a copy button, which suits step-by-step tutorials
- Quotes for anything you want to call out

> Write the post in plain text, save the file, and the site does the rest.

## Preview, then publish

Save the file and check it at `localhost:4000`. When it looks right, commit and push with GitHub Desktop, and the live site updates within a minute or two.
