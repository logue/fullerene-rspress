---
description: Add file names and titles to Rspress code blocks using Markdown code fence metadata.
---

# Title

Use `filename` to show a file name with the icon of its file type:

````md
```js filename="foo.js"
console.log('Hello World');
```
````

```js filename="foo.js"
console.log('Hello World');
```

Use `title` for any other caption. It has no icon:

```js title="Print a message"
console.log('Hello World');
```
