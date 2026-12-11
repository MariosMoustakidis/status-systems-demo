// Status Systems: one script for every page; each block runs only where its markup exists.
(function () {
  var root = document.documentElement;
  // relative path back to the site root, written by the build on <html data-root>
  var ROOT = root.dataset.root || '';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---- the signature move: one colour for every frame on the page ----------
  var GRAIN_V = 'repeating-linear-gradient(92deg, rgb(58 32 14 / 0.38) 0 1px, transparent 1px 6px, rgb(160 110 70 / 0.25) 6px 7px, transparent 7px 12px)';
  var GRAIN_H = 'repeating-linear-gradient(2deg, rgb(58 32 14 / 0.38) 0 1px, transparent 1px 6px, rgb(160 110 70 / 0.25) 6px 7px, transparent 7px 12px)';
  var NO_GRAIN = 'linear-gradient(transparent, transparent)';
  var COLOURS = [
    { id: 'white',  name: 'Λευκό',           code: 'RAL 9016', hex: '#ECEBE5' },
    { id: 'anthra', name: 'Ανθρακί',         code: 'RAL 7016', hex: '#383E42' },
    { id: 'black',  name: 'Μαύρο',           code: 'RAL 9005', hex: '#17181A' },
    { id: 'brown',  name: 'Καφέ',            code: 'RAL 8017', hex: '#45322E' },
    { id: 'silver', name: 'Ασημί',           code: 'RAL 9006', hex: '#A6A9AA' },
    { id: 'wood',   name: 'Απομίμηση ξύλου', code: 'Εφέ ξύλου', hex: '#7B4F2E', grain: true }
  ];
  var current = COLOURS[1];
  // the chosen colour follows the visitor from page to page
  try {
    var saved = localStorage.getItem('ss-colour');
    COLOURS.forEach(function (colour) {
      if (colour.id === saved) {
        current = colour;
      }
    });
  } catch (error) {}

  // each product photo exists once per colour; all but the first are added here
  var sheets = document.querySelectorAll('.sheet[data-product]');
  sheets.forEach(function (sheet) {
    var first = sheet.querySelector('img');
    COLOURS.forEach(function (colour) {
      if (colour.id === first.dataset.colour) {
        return;
      }
      var img = document.createElement('img');
      img.src = ROOT + 'assets/range/' + sheet.dataset.product + '-' + colour.id + '.webp';
      img.width = 800;
      img.height = 1000;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.dataset.colour = colour.id;
      sheet.append(img);
    });
  });
  var groups = document.querySelectorAll('[data-swatches]');

  groups.forEach(function (group) {
    COLOURS.forEach(function (colour) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'swatch';
      button.setAttribute('role', 'radio');
      button.dataset.colour = colour.id;
      var chip = document.createElement('span');
      chip.className = 'swatch__chip';
      chip.style.background = colour.grain ? GRAIN_V + ', ' + colour.hex : colour.hex;
      if (colour.id === 'silver') {
        chip.style.background = 'linear-gradient(90deg, #C8CBCC, #9DA1A3 50%, #B6B9BA)';
      }
      var name = document.createElement('span');
      name.className = 'swatch__name';
      name.textContent = colour.name;
      var code = document.createElement('span');
      code.className = 'swatch__code';
      code.textContent = colour.code;
      button.append(chip, name, code);
      button.setAttribute('aria-label', colour.name + ', ' + colour.code);
      button.addEventListener('click', function () {
        setColour(colour);
      });
      group.append(button);
    });
    group.addEventListener('keydown', function (event) {
      var keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (!(event.key in keys)) {
        return;
      }
      event.preventDefault();
      var index = COLOURS.indexOf(current);
      var next = COLOURS[(index + keys[event.key] + COLOURS.length) % COLOURS.length];
      setColour(next);
      group.querySelector('[data-colour="' + next.id + '"]').focus();
    });
  });

  function setColour(colour) {
    current = colour;
    try {
      localStorage.setItem('ss-colour', colour.id);
    } catch (error) {}
    root.style.setProperty('--frame', colour.hex);
    root.style.setProperty('--frame-grain-v', colour.grain ? GRAIN_V : NO_GRAIN);
    root.style.setProperty('--frame-grain-h', colour.grain ? GRAIN_H : NO_GRAIN);
    document.querySelectorAll('.swatch').forEach(function (button) {
      var on = button.dataset.colour === colour.id;
      button.setAttribute('aria-checked', on ? 'true' : 'false');
      button.tabIndex = on ? 0 : -1;
    });
    document.querySelectorAll('[data-colour-name]').forEach(function (el) {
      el.textContent = colour.name + ' · ' + colour.code;
    });
    document.querySelectorAll('.sheet[data-product] img, [data-stack] img').forEach(function (img) {
      img.classList.toggle('is-on', img.dataset.colour === colour.id);
    });
  }
  setColour(current);

  // ---- hero door photos: one room and one sliding panel per colour ---------
  var hero = document.getElementById('koufoma');
  if (hero) {
    function addHeroColours() {
      document.querySelectorAll('[data-stack]').forEach(function (stack) {
        var kind = stack.dataset.stack;
        COLOURS.forEach(function (colour) {
          if (stack.querySelector('img[data-colour="' + colour.id + '"]')) {
            return;
          }
          var picture = document.createElement('picture');
          var source = document.createElement('source');
          source.media = '(max-aspect-ratio: 4/5)';
          source.srcset = ROOT + 'assets/hero/' + kind + '-m-' + colour.id + '.webp';
          var img = document.createElement('img');
          img.src = ROOT + 'assets/hero/' + kind + '-' + colour.id + '.webp';
          img.alt = '';
          img.decoding = 'async';
          img.dataset.colour = colour.id;
          if (kind === 'room') {
            img.className = 'room';
          }
          img.classList.toggle('is-on', colour.id === current.id);
          picture.append(source, img);
          stack.append(picture);
        });
      });
    }
    if (document.readyState === 'complete') {
      addHeroColours();
    } else {
      addEventListener('load', addHeroColours);
    }

    // ---- the hero door, driven off the act's own progress ---------------------
    var scene = hero.querySelector('.scene');
    // the buttons sit under the lettering, however many lines it wraps to
    var heroLabel = hero.querySelector('.plate--label');
    new ResizeObserver(function () {
      heroLabel.parentElement.style.setProperty('--label-h', heroLabel.offsetHeight + 'px');
    }).observe(heroLabel);
    var pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    if (finePointer && !reduce) {
      hero.addEventListener('pointermove', function (event) {
        pointer.tx = event.clientX / innerWidth * 2 - 1;
        pointer.ty = event.clientY / innerHeight * 2 - 1;
      });
    }
    function easeInOut(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
    var lastOpen = -1;
    function frame() {
      var p = parseFloat(hero.style.getPropertyValue('--sc-p')) || 0;
      var t = Math.min(Math.max((p - 0.1) / 0.46, 0), 1);
      var open = easeInOut(t);
      if (reduce) {
        open = p > 0.3 ? 1 : 0;
      }
      if (Math.abs(open - lastOpen) > 0.0005) {
        scene.style.setProperty('--open', open.toFixed(4));
        lastOpen = open;
      }
      pointer.x += (pointer.tx - pointer.x) * 0.07;
      pointer.y += (pointer.ty - pointer.y) * 0.07;
      scene.style.setProperty('--mx', pointer.x.toFixed(3));
      scene.style.setProperty('--my', pointer.y.toFixed(3));
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // ---- the menu -------------------------------------------------------------
  var chrome = document.querySelector('.chrome');
  var menu = document.querySelector('[data-menu]');
  var menuToggle = document.querySelector('[data-menu-toggle]');
  var menuLabel = document.querySelector('[data-menu-label]');
  var menuOpenedAt = 0;
  function setMenu(open, returnFocus) {
    chrome.classList.toggle('is-menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuLabel.textContent = open ? 'Κλείσιμο' : 'Μενού';
    if (open) {
      menuOpenedAt = scrollY;
      menu.removeAttribute('inert');
      menu.querySelector('a').focus({ preventScroll: true });
      return;
    }
    menu.setAttribute('inert', '');
    if (returnFocus) {
      menuToggle.focus({ preventScroll: true });
    }
  }
  menuToggle.addEventListener('click', function () {
    setMenu(!chrome.classList.contains('is-menu-open'), true);
  });
  menu.addEventListener('click', function (event) {
    if (event.target.closest('a')) {
      setMenu(false, false);
    }
  });
  document.querySelector('[data-menu-close]').addEventListener('click', function () {
    setMenu(false, true);
  });
  addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && chrome.classList.contains('is-menu-open')) {
      setMenu(false, true);
    }
  });
  // a real scroll closes it; the small jitters of a phone's address bar do not
  addEventListener('scroll', function () {
    if (chrome.classList.contains('is-menu-open') && Math.abs(scrollY - menuOpenedAt) > 48) {
      setMenu(false, false);
    }
  }, { passive: true });

  // ---- the scroll hint: shown when someone stops inside a pinned act that has more to give
  var hint = document.querySelector('[data-hint]');
  if (hint) {
    var hintText = hint.querySelector('[data-hint-text]');
    var range = document.getElementById('seires');
    var HINTS = {
      door: 'Κάντε κύλιση για να ανοίξει η πόρτα',
      next: 'Συνεχίστε την κύλιση',
      side: 'Κάντε κύλιση για όλες τις σειρές'
    };
    var lastMove = performance.now();
    var idleFor = 1400;
    function noteMove() {
      lastMove = performance.now();
      hint.classList.remove('is-on');
    }
    addEventListener('scroll', noteMove, { passive: true });
    addEventListener('pointerdown', noteMove, { passive: true });
    addEventListener('keydown', noteMove);
    function isPinned(el) {
      var r = el.getBoundingClientRect();
      return r.top <= 1 && r.bottom >= innerHeight - 1;
    }
    function progressOf(el) {
      return parseFloat(el.style.getPropertyValue('--sc-p')) || 0;
    }
    setInterval(function () {
      if (document.hidden || performance.now() - lastMove < idleFor) {
        return;
      }
      var kind = null;
      var pos = 'low';
      if (isPinned(hero)) {
        var heroP = progressOf(hero);
        if (heroP < 0.1) {
          kind = 'door';
          pos = 'above-cta';
        } else if (heroP < 0.9) {
          kind = 'next';
          // on a phone the colour plate takes the bottom once the door is open
          pos = heroP < 0.5 ? 'above-cta' : 'top';
        }
      } else if (isPinned(range) && progressOf(range) < 0.9) {
        kind = 'side';
      }
      if (!kind) {
        hint.classList.remove('is-on');
        return;
      }
      if (hint.dataset.kind !== kind) {
        hint.dataset.kind = kind;
        hintText.textContent = HINTS[kind];
      }
      hint.dataset.pos = pos;
      hint.classList.add('is-on');
      // the first hint comes quickly, later ones only after a real pause
      idleFor = 2600;
    }, 250);
  }

  // ---- the inquiry: honest about being a demo -------------------------------
  var form = document.querySelector('.inquiry');
  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var system = form.querySelector('input[name="system"]:checked').value;
      var status = form.querySelector('[data-status]');
      status.textContent = 'Δοκιμαστική σελίδα: η φόρμα δεν αποστέλλεται ακόμα. Επιλογή: ' + system + ', ' + current.name + '. Για προσφορά καλέστε στο 697 201 2573.';
    });

    // a product page link carries the system: /contact/?system=Ρολά
    var wanted = new URLSearchParams(location.search).get('system');
    if (wanted) {
      form.querySelectorAll('input[name="system"]').forEach(function (input) {
        if (input.value === wanted) {
          input.checked = true;
        }
      });
    }
  }
})();
