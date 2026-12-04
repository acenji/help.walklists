// Route-splitting guides: the numbers and the quiz. The data is written into each page.
(function () {
    // A guide without the numbers block still gets its quiz.
    var el = document.getElementById('split-data');
    var D = el ? JSON.parse(el.textContent) : null, walkers = '3', measure = 'walkSecondsPerDoor';
    var higher = { doorsPerWalkerHour: true, doorsDone: true };
    var show = { walkSecondsPerDoor: function (v) { return Math.round(v) + ' s'; }, doorsPerWalkerHour: function (v) { return v.toFixed(1) + ' an hour'; }, doorGap: function (v) { return Math.round(v) + ' doors apart'; }, doorsDone: function (v) { return Math.round(v) + ' doors'; } };
    function clock(s) { var m = Math.round(s / 60); return Math.floor(m / 60) + ' h ' + (m % 60) + ' m'; }
    function draw() {
        if (!D) return;
        var k = document.getElementById('sp-kpis');
        if (k) {
            var r = D.ways[D.current][walkers];
            k.innerHTML = [[show.walkSecondsPerDoor(r.walkSecondsPerDoor), 'average walk to the next door'], [r.doorsPerWalkerHour.toFixed(1), 'doors per walker per hour'], [Math.round(r.doorGap), 'door gap between the busiest and quietest walker'], [clock(r.longestOutingSeconds), 'longest outing']]
                .map(function (x) { return '<div class="sp-card"><b>' + x[0] + '</b><small>' + x[1] + '</small></div>'; }).join('');
        }
        var rows = Object.keys(D.names).map(function (w) { return [w, D.ways[w][walkers][measure]]; }).sort(function (a, b) { return higher[measure] ? b[1] - a[1] : a[1] - b[1]; });
        var max = Math.max.apply(null, rows.map(function (x) { return x[1]; }).concat([1]));
        document.getElementById('sp-bars').innerHTML = rows.map(function (x) { return '<div class="sp-bar' + (x[0] === D.current ? ' me' : '') + '">' + (D.links[x[0]] ? '<a href="' + D.links[x[0]] + '">' + D.names[x[0]] + '</a>' : '<span>' + D.names[x[0]] + '</span>') + '<span><i style="width:' + Math.max(2, x[1] / max * 100) + '%"></i></span><span>' + show[measure](x[1]) + '</span></div>'; }).join('');
    }
    function seg(id, fn) {
        var box = document.getElementById(id);
        if (box) box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; Array.prototype.forEach.call(box.children, function (x) { x.className = x === b ? 'on' : ''; }); fn(b); draw(); });
    }
    seg('sp-walkers', function (b) { walkers = b.getAttribute('data-n'); });
    seg('sp-metric', function (b) { measure = b.getAttribute('data-m'); });
    draw();

    var quizBox = document.getElementById('sp-quiz');
    if (!quizBox) return;
    var quiz = JSON.parse(quizBox.getAttribute('data-quiz')), score = 0, answered = 0, stars = document.getElementById('sp-stars');
    quiz.forEach(function (q, i) {
        var d = document.createElement('div'); d.className = 'sp-q'; var t = document.createElement('b'); t.textContent = q[0]; d.appendChild(t);
        q[1].forEach(function (o, j) { var b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.addEventListener('click', function () {
            if (d.getAttribute('data-done')) return; d.setAttribute('data-done', '1'); answered++; var ok = j === q[2]; if (ok) score++;
            b.className = ok ? 'ok' : 'no'; d.querySelectorAll('button')[q[2]].className = 'ok';
            stars.textContent = new Array(score + 1).join('★') + new Array(quiz.length - score + 1).join('☆') + (answered === quiz.length ? '  ' + score + ' of ' + quiz.length : '');
        }); d.appendChild(b); });
        quizBox.appendChild(d);
    });
    stars.textContent = new Array(quiz.length + 1).join('☆');
})();
