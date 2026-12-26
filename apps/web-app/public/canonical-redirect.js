(function () {
  try {
    var host = window.location.hostname.toLowerCase();
    var path = window.location.pathname || '/';
    var search = window.location.search || '';
    var hash = window.location.hash || '';
    var target = null;
    if (host === 'attending.hashpass.tech') {
      if (path === '/attending' || path === '/attending/' || path === '/attending/index.html') {
        target = 'https://attending.hashpass.tech/' + search + hash;
      }
      var isAttendingLanding = /^\/attending\/?$/i.test(path);
      var legacyEvent = isAttendingLanding ? null : path.match(/^\/([a-z0-9][a-z0-9-]{0,79})\/?$/i);
      var attendingEvent = path.match(/^\/attending\/([a-z0-9][a-z0-9-]{0,79})\/?$/i);
      var eventSlug = legacyEvent ? legacyEvent[1] : attendingEvent ? attendingEvent[1] : null;
      if (eventSlug) {
        var encodedSlug = encodeURIComponent(eventSlug.toLowerCase());
        target = 'https://hashpass.tech/attending/' + encodedSlug + '/' + search + hash;
      }
    } else if (host === 'club.hashpass.tech') {
      target = 'https://hashpass.club' + path + search + hash;
    } else if (host === 'hashpass.club') {
      if (path === '/attending') {
        target = 'https://hashpass.club/attending/' + search + hash;
      } else if (/^\/attendings(?:\/index\.html)?$/i.test(path)) {
        target = 'https://hashpass.club/attendings/' + search + hash;
      }
    } else if (host === 'docs.hashpass.tech') {
      if (path === '/' || path === '/documentation' || path === '/documentation/') {
        target = 'https://hashpass.club/documentation/' + search + hash;
      } else if (!path.startsWith('/documentation/')) {
        target =
          'https://hashpass.club/documentation' +
          (path.charAt(0) === '/' ? path : '/' + path) +
          search +
          hash;
      }
    } else if (
      host === 'bsl.hashpass.tech' ||
      host === 'bsl-dev.hashpass.tech' ||
      host === 'cbweek.hashpass.tech' ||
      host === 'cbweek-dev.hashpass.tech' ||
      host === 'cbweek2026.hashpass.tech'
    ) {
      target = 'https://hashpass.tech' + path + search + hash;
    }

    if (target && target !== window.location.href) {
      window.location.replace(target);
    }
  } catch (error) {}
})();
