const site = new URLSearchParams(location.search)
  .get('from') === 'website';

const suffix = site ? '?from=website' : '';
const tabs = document.getElementById('meeting-tabs');

if (tabs) {
  const row = document.createElement('div');
  row.id = 'portal-row';

  const calendar = document.createElement('a');
  calendar.href = 'members.html' + suffix + '#calendar';
  calendar.textContent = 'Calendar';

  tabs.before(row);
  row.append(calendar, tabs);
}

const upcoming = document.querySelector('[data-mode="upcoming"]');

if (upcoming) {
  upcoming.textContent = 'Next 7 Days';
}

const style = document.createElement('style');

style.textContent = `
#portal-row {
  display:flex;
  flex-wrap:wrap;
  gap:8px;
  margin:14px 0;
}

#portal-row #meeting-tabs {
  display:contents;
}

#portal-row a {
  flex:1 1 155px;
  padding:12px;
  border-radius:12px;
  color:white;
  background:#203040;
  text-align:center;
  text-decoration:none;
  font-weight:700;
}

#portal-row a[aria-current="page"] {
  background:#f7bf5b;
  color:#17120d;
}

#portal-row a:focus-visible,
#church-nav :focus-visible {
  outline:2px solid #f7bf5b;
  outline-offset:2px;
}

#church-nav {
  background:#100e19;
  border-bottom:1px solid #51365e;
  color:white;
  position:relative;
  z-index:20;
  padding:12px 16px;
}

#church-nav .bar,
#church-nav .links {
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:4px;
}

#church-nav .bar {
  max-width:1200px;
  margin:auto;
}

#church-nav a,
#church-nav summary,
#church-nav button {
  display:block;
  font:700 14px/1.4 system-ui;
  color:white;
  text-decoration:none;
  padding:12px 9px;
  cursor:pointer;
  border-radius:8px;
}

#church-nav .logo {
  padding:0;
}

#church-nav img {
  display:block;
  width:62px;
  height:62px;
}

#church-nav button {
  display:none;
  background:#30203c;
  border:1px solid #74528a;
}

#church-nav summary::after {
  content:" ▾";
  color:#f7bf5b;
}

#church-nav details {
  position:relative;
}

#church-nav .group {
  position:absolute;
  top:100%;
  left:0;
  width:240px;
  background:#191627;
  border:1px solid #51365e;
  padding:6px;
  border-radius:12px;
  box-shadow:0 12px 24px #0006;
}

#church-nav details:last-child .group {
  right:0;
  left:auto;
}

#church-nav a:hover,
#church-nav summary:hover,
#church-nav details[open]>summary {
  color:#f7bf5b;
  background:#30213b;
}

@media(max-width:1050px) {
  #church-nav .bar {
    flex-wrap:wrap;
  }

  #church-nav button {
    display:block;
  }

  #church-nav .links {
    display:none;
    width:100%;
  }

  #church-nav button[aria-expanded="true"]+.links {
    display:block;
  }

  #church-nav .group {
    position:static;
    width:100%;
    box-shadow:none;
  }
}

@media(max-width:570px) {
  #portal-row a {
    flex-basis:100%;
  }
}
`;

document.head.append(style);

if (site) {

  for (const a of document.querySelectorAll('a[href]')) {
    if (
      a.origin === location.origin &&
      /\/(members|meeting-request)\.html$/.test(a.pathname) &&
      !a.getAttribute('href').startsWith('#')
    ) {
      const url = new URL(a.href);
      url.searchParams.set('from','website');
      a.href = url.href;
    }
  }

  const home = 'https://bethelamelancaster.com/';

  const link = (name,path) =>
    `<a href="${new URL(path,home)}">${name}</a>`;

  const group = (name,items) => `
    <details>
      <summary>${name}</summary>
      <div class="group">
        ${items.map(([n,p])=>link(n,p)).join('')}
      </div>
    </details>`;

  const nav = document.createElement('nav');

  nav.id = 'church-nav';
  nav.setAttribute('aria-label','Church website');

  nav.innerHTML = `
    <div class="bar">

      <a class="logo" href="${home}">
        <img
          alt="Bethel AME Lancaster"
          referrerpolicy="no-referrer"
          src="https://img1.wsimg.com/isteam/ip/954e0636-b4de-46c5-a7d4-103637f426dc/blob-e292051.png/:/rs=w:175,h:175,cg:true,m/cr=w:175,h:175/qt=q:95">
      </a>

      <button type="button"
        aria-expanded="false"
        aria-controls="church-links">
        ☰ Menu
      </button>

      <div class="links" id="church-links">

        ${link('Home','/')}

        ${group('About',[
          ['About our Pastor','about-our-pastor'],
          ['Our Local Church History','our-local-church-history'],
          ['Our Church Leaders','our-church-leaders'],
          ['AME Denomination History','ame-denomination-history'],
          ['Our Mission','our-mission']
        ])}

        ${group('Visit',[
          ['Services','services'],
          ['Visitor Form','visitor-form']
        ])}

        ${group('Living the Experience',[
          ['LTE','lte'],
          ['Group Packages','group-packages']
        ])}

        ${group('Ministries',[
          ['Food Bank','food-bank'],
          ['Senior Center','senior-center']
        ])}

        ${link('Events','https://events.bethelamelancaster.com/')}
        ${link('Contact Us','contact-us')}
        ${link('Donate','donate')}

        ${group('More',[
          ['Watch Live','watch-live'],
          ['Prayers','prayers'],
          ['App','app'],
          ['Socials','socials'],
          ['Member Portal',location.origin+'/members.html?from=website']
        ])}

      </div>
    </div>`;

  document.body.prepend(nav);

  const button = nav.querySelector('button');

  button.onclick = () => button.setAttribute(
    'aria-expanded',
    button.getAttribute('aria-expanded') === 'true'
      ? 'false' : 'true'
  );

  function closeMenus(keep) {
    for (const d of nav.querySelectorAll('details[open]')) {
      if (d !== keep) d.open = false;
    }

    if (!keep) {
      button.setAttribute('aria-expanded','false');
    }
  }

  document.addEventListener('click', e => {
    if (!nav.contains(e.target)) {
      closeMenus();
    } else if (e.target.closest('summary')) {
      closeMenus(e.target.closest('details'));
    }
  });

  nav.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;

    const d = nav.querySelector('details[open]');

    if (d) {
      d.open = false;
      d.querySelector('summary').focus();
    } else {
      closeMenus();
      button.focus();
    }
  });
}
