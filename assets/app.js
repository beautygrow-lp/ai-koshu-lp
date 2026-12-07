// Entry form: builds an application message, copies it, and opens the Instagram DM thread.
// Nothing is sent to any server from this page.
(function () {
  'use strict';
  var form = document.getElementById('entry-form');
  if (!form) return;
  var out = document.getElementById('entry-text');
  var go = document.getElementById('entry-go');
  var msg = document.getElementById('entry-msg');
  var copyBtn = document.getElementById('entry-copy');

  function picked(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }

  function build() {
    var date = picked('date');
    var way = picked('way');
    var name = (form.elements.namae.value || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 40);
    var lines = ['AI講習に申し込みます。'];
    lines.push('日程：' + (date || '（未選択）'));
    lines.push('参加方法：' + (way || '（未選択）'));
    if (name) lines.push('お名前：' + name);
    out.value = lines.join('\n');
    return { ok: Boolean(date && way), text: out.value };
  }

  function say(text, isError) {
    msg.textContent = text;
    msg.className = isError ? 'fmsg err' : 'fmsg';
  }

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacy(); });
    }
    return Promise.resolve(legacy());
  }

  function legacy() {
    try {
      out.focus();
      out.select();
      return document.execCommand('copy');
    } catch (e) {
      return false;
    }
  }

  form.addEventListener('change', build);
  form.addEventListener('input', build);
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  go.addEventListener('click', function (e) {
    var r = build();
    if (!r.ok) {
      e.preventDefault();
      say('日程と参加方法を選んでください。', true);
      return;
    }
    copy(r.text).then(function (done) {
      say(done
        ? '申込文をコピーしました。開いたインスタのDMに貼り付けて、送信してください。'
        : 'コピーできませんでした。下の申込文を長押しでコピーして、DMに貼り付けてください。', !done);
    });
  });

  copyBtn.addEventListener('click', function () {
    var r = build();
    copy(r.text).then(function (done) {
      say(done ? '申込文をコピーしました。' : '下の申込文を長押しでコピーしてください。', !done);
    });
  });

  build();
})();
