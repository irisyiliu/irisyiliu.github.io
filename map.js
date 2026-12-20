(async function () {
  const T = window.TRAVEL;
  const tip = document.getElementById('map-tip');
  const world = await d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json');
  const countries = topojson.feature(world, world.objects.countries).features;
  const lit = new Set(T.regions);
  const show = (e, html) => { tip.hidden = false; tip.innerHTML = html; tip.style.left = e.clientX + 14 + 'px'; tip.style.top = e.clientY + 14 + 'px'; };
  const hide = () => { tip.hidden = true; };
  const box = (w, s, e, n) => ({ type: 'MultiPoint', coordinates: [[w, s], [e, s], [e, n], [w, n], [(w + e) / 2, n], [(w + e) / 2, s]] });

  function panel(id, extent, rotate, cities) {
    const W = 640, H = 460;
    const svg = d3.select('#' + id).append('svg').attr('viewBox', `0 0 ${W} ${H}`);
    const proj = d3.geoConicEqualArea().rotate(rotate).parallels([25, 45]).fitExtent([[24, 24], [W - 24, H - 24]], extent);
    const path = d3.geoPath(proj);
    svg.append('path').datum(d3.geoGraticule().step([10, 10])()).attr('class', 'grat').attr('d', path);
    svg.append('g').selectAll('path').data(countries).join('path')
      .attr('d', path)
      .attr('class', d => lit.has(d.properties.name) ? 'country lit' : 'country')
      .on('mousemove', (e, d) => show(e, `<strong>${d.properties.name}</strong>`))
      .on('mouseleave', hide);
    const g = svg.append('g');
    cities.forEach((c, i) => {
      const p = proj(c.coords); if (!p) return;
      g.append('circle').attr('class', 'halo').attr('cx', p[0]).attr('cy', p[1]).attr('r', 9);
      g.append('circle').attr('class', 'pulse').attr('cx', p[0]).attr('cy', p[1]).attr('r', 4.5).style('animation-delay', (i % 7) * 0.35 + 's');
      g.append('circle').attr('class', 'city').attr('cx', p[0]).attr('cy', p[1]).attr('r', 4)
        .on('mousemove', e => show(e, `<strong>${c.name}</strong>${c.note ? '<br>' + c.note : ''}`))
        .on('mouseleave', hide);
    });
  }

  const us = T.cities.filter(c => c.group === 'United States');
  const asia = T.cities.filter(c => c.group !== 'United States');
  panel('map-us', box(-124, 16, -64, 50), [96, 0], us);
  panel('map-cn', box(86, 18, 132, 52), [-108, 0], asia);
  document.getElementById('city-count').textContent = T.cities.length;
})();
