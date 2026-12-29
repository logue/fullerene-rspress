---
description: Markdown のコードフェンスのメタ情報を使って、Rspress のコードブロックにファイル名やタイトルを付けます。
---

# タイトル

`filename` を使うと、ファイルの種類を表すアイコン付きでファイル名を表示します。

````md
```js filename="foo.js"
console.log('Hello World');
```
````

```js filename="foo.js"
console.log('Hello World');
```

それ以外の見出しには `title` を使います。アイコンは付きません。

```js title="メッセージを表示する"
console.log('Hello World');
```
