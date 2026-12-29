---
description: 使用 Markdown 代码围栏的元信息，为 Rspress 代码块添加文件名和标题。
---

# 标题

使用 `filename` 显示文件名及其文件类型图标：

````md
```js filename="foo.js"
console.log('Hello World');
```
````

```js filename="foo.js"
console.log('Hello World');
```

其他标题请使用 `title`，它不带图标：

```js title="输出一条消息"
console.log('Hello World');
```
