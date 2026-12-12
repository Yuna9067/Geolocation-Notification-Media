export class Timeline {
    constructor(container) {
        this.container = container;
    }

    add({ type, content, coords}) {
        const post = document.createElement('article')
        post.className = 'post';

        const now = new Date();
        const date = document.createElement('time');
        date.className = 'post-date';
        date.dateTime = now.toISOString();
        date.textContent = now.toLocaleString('ru-RU');

        const body = document.createElement('div')
        body.className = 'post-body';
        if (type === 'text') {
            body.textContent = content;
        } else {
            const el = document.createElement(type);
            el.controls = true;
            el.src = content;
            body.append(el)
        }

        const geo = document.createElement('div')
        geo.className = 'post-geo';
        geo.textContent = `[${coords.latitude}, ${coords.longitude}]`;

        post.append(date, body, geo);
        this.container.prepend(post)
    }
}