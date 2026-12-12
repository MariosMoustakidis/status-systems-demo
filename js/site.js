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
    document.querySelectorAll('.sheet[data-product], [data-stack]').forEach(function (group) {
      var next = group.querySelector('img[data-colour="' + colour.id + '"]');
      if (next) {
        showWhenLoaded(group, next);
      }
    });
  }

  // swap only once the new photo can paint, so a slow connection never shows an empty frame
  function showWhenLoaded(group, next) {
    function swap() {
      if (current.id !== next.dataset.colour) {
        return;
      }
      group.querySelectorAll('img').forEach(function (img) {
        img.classList.toggle('is-on', img === next);
      });
    }
    if (next.complete && next.naturalWidth) {
      swap();
      return;
    }
    next.decode().then(swap, swap);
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

    // ---- the hero door: it opens by itself once, then the visitor works it --
    var scene = hero.querySelector('.scene');
    var doorButton = hero.querySelector('[data-door]');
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
    // one run of the door: the handle turns up, then the panel slides; closing plays it backwards
    var TURN_MS = 450;
    var OPEN_MS = 2400;
    var TURN_SHARE = TURN_MS / (TURN_MS + OPEN_MS);
    var door = { value: 0, from: 0, to: 0, start: 0, ms: 0 };
    function setDoor(target, animate) {
      door.from = door.value;
      door.to = target;
      door.start = performance.now();
      door.ms = animate && !reduce ? (TURN_MS + OPEN_MS) * Math.abs(target - door.value) : 0;
      var open = target === 1;
      doorButton.setAttribute('aria-pressed', String(open));
      doorButton.setAttribute('aria-label', open ? 'Κλείστε τη συρόμενη πόρτα' : 'Ανοίξτε τη συρόμενη πόρτα');
    }
    // the button ripples once the door has opened, until the visitor first works it
    var invited = false;
    doorButton.addEventListener('click', function () {
      invited = true;
      doorButton.classList.remove('is-inviting');
      setDoor(door.to === 1 ? 0 : 1, true);
    });

    // first visit in this session: let the page settle, then open it slowly; after that it is simply open
    var opened = false;
    try {
      opened = sessionStorage.getItem('ss-door') === '1';
      sessionStorage.setItem('ss-door', '1');
    } catch (error) {}
    if (opened || reduce) {
      setDoor(1, false);
    } else {
      setDoor(0, false);
      var startOpening = function () {
        setTimeout(function () {
          var inView = hero.getBoundingClientRect().bottom > innerHeight * 0.4;
          if (door.to === 0) {
            setDoor(1, inView);
          }
        }, 700);
      };
      if (document.readyState === 'complete') {
        startOpening();
      } else {
        addEventListener('load', startOpening);
      }
    }

    var lastOpen = -1;
    function frame(now) {
      var t = door.ms ? Math.min((now - door.start) / door.ms, 1) : 1;
      door.value = door.from + (door.to - door.from) * t;
      if (Math.abs(door.value - lastOpen) > 0.0005) {
        var turn = Math.min(door.value / TURN_SHARE, 1);
        var slide = Math.max((door.value - TURN_SHARE) / (1 - TURN_SHARE), 0);
        scene.style.setProperty('--turn', easeInOut(turn).toFixed(4));
        scene.style.setProperty('--open', easeInOut(slide).toFixed(4));
        lastOpen = door.value;
      }
      if (!invited && t === 1 && door.to === 1) {
        invited = true;
        doorButton.classList.add('is-inviting');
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

  // ---- the phone action bar steps aside while the form is on screen ------------
  var actbar = document.querySelector('[data-actbar]');
  var inquiry = document.querySelector('.inquiry');
  if (actbar && inquiry) {
    new IntersectionObserver(function (entries) {
      actbar.classList.toggle('is-hidden', entries[0].isIntersecting);
    }).observe(inquiry);
  }

  // ---- the inquiry: honest about being a demo -------------------------------
  var form = document.querySelector('.inquiry');
  if (form) {
    var status = form.querySelector('[data-status]');
    var nameInput = form.querySelector('#f-name');
    var telInput = form.querySelector('#f-tel');

    // name and phone are all the workshop needs to call back; each says what is wrong under it
    function showError(input, message) {
      var error = document.getElementById(input.getAttribute('aria-describedby'));
      error.textContent = message;
      input.closest('.field').classList.toggle('is-invalid', Boolean(message));
      input.setAttribute('aria-invalid', String(Boolean(message)));
    }
    function checkName() {
      var message = nameInput.value.trim() ? '' : 'Γράψτε το όνομά σας.';
      showError(nameInput, message);
      return !message;
    }
    // a Greek number has ten digits; +30 or 0030 in front is fine
    function checkTel() {
      var digits = telInput.value.replace(/[^0-9]/g, '').replace(/^(0030|30)(?=[0-9]{10}$)/, '');
      var message = '';
      if (!digits) {
        message = 'Γράψτε ένα τηλέφωνο για να σας καλέσουμε.';
      } else if (!/^[26][0-9]{9}$/.test(digits)) {
        message = 'Ελέγξτε το τηλέφωνο: θέλει 10 ψηφία.';
      }
      showError(telInput, message);
      return !message;
    }
    function checkField(input) {
      if (input === nameInput) {
        return checkName();
      }
      return checkTel();
    }
    // checked on leaving a filled field, and again while fixing one marked wrong
    [nameInput, telInput].forEach(function (input) {
      input.addEventListener('blur', function () {
        if (input.value.trim()) {
          checkField(input);
        }
      });
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true') {
          checkField(input);
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var nameOk = checkName();
      var telOk = checkTel();
      if (!nameOk || !telOk) {
        status.textContent = '';
        (nameOk ? telInput : nameInput).focus();
        return;
      }
      var system = form.querySelector('input[name="system"]:checked').value;
      var photoNote = photos.length ? ' Οι φωτογραφίες (' + photos.length + ') δεν ανεβαίνουν στη δοκιμαστική σελίδα.' : '';
      status.textContent = 'Δοκιμαστική σελίδα: η φόρμα δεν αποστέλλεται ακόμα. Επιλογή: ' + system + '.' + photoNote + ' Για προσφορά καλέστε στο 697 201 2573.';
    });

    // photos: previewed on the visitor's own device only; nothing is uploaded from the demo
    var photos = [];
    var photoInput = form.querySelector('[data-photos]');
    var drop = form.querySelector('[data-drop]');
    var thumbs = form.querySelector('[data-thumbs]');
    function renderThumbs() {
      thumbs.querySelectorAll('img').forEach(function (img) {
        URL.revokeObjectURL(img.src);
      });
      thumbs.textContent = '';
      photos.forEach(function (file, index) {
        var item = document.createElement('li');
        var img = document.createElement('img');
        img.src = URL.createObjectURL(file);
        img.alt = file.name;
        var remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'thumbs__remove';
        remove.setAttribute('aria-label', 'Αφαίρεση ' + file.name);
        remove.textContent = '×';
        remove.addEventListener('click', function () {
          photos.splice(index, 1);
          renderThumbs();
        });
        item.append(img, remove);
        thumbs.append(item);
      });
    }
    function addPhotos(files) {
      Array.prototype.forEach.call(files, function (file) {
        if (file.type.indexOf('image/') === 0) {
          photos.push(file);
        }
      });
      renderThumbs();
    }
    photoInput.addEventListener('change', function () {
      addPhotos(photoInput.files);
      photoInput.value = '';
    });
    ['dragenter', 'dragover'].forEach(function (type) {
      drop.addEventListener(type, function (event) {
        event.preventDefault();
        drop.classList.add('is-over');
      });
    });
    ['dragleave', 'drop'].forEach(function (type) {
      drop.addEventListener(type, function () {
        drop.classList.remove('is-over');
      });
    });
    drop.addEventListener('drop', function (event) {
      event.preventDefault();
      addPhotos(event.dataTransfer.files);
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
