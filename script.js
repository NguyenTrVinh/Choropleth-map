const COUNTY_URL = 'https://cdn.freecodecamp.org/testable-projects-fcc/data/choropleth_map/counties.json';
const EDU_URL = 'https://cdn.freecodecamp.org/testable-projects-fcc/data/choropleth_map/for_user_education.json';
let countyData;
let eduData;

const w = 960, h = 600;
const svg = d3.select("#map")
      .append("svg")
      .attr("width", w)
      .attr("height", h)
      .style('background-color', 'white')

const tooltip = d3.select("#tooltip");


Promise.all([d3.json(COUNTY_URL), d3.json(EDU_URL)])
  .then(([county, edu]) => {
    countyData = topojson.feature(county, county.objects.counties).features
    eduData = edu;
    
  
    const min = d3.min(eduData, d => d.bachelorsOrHigher)
    const max = d3.max(eduData, d => d.bachelorsOrHigher)
    const color = d3.scaleQuantize()
      .domain([min, max])
      .range(d3.schemeGreens[9].slice(2))
  
  
  svg.selectAll('path')
     .data(countyData)
     .enter()
     .append('path') 
     .attr('d', d3.geoPath())
     .attr('class', 'county')
     .attr('data-fips', d => d.id)
     .attr('fill', (d) => {
      const county = eduData.find(item => item.fips === d.id)
      return color(county.bachelorsOrHigher)
     })
     .attr('data-fips', d => d.id)
     .attr('data-education', d => {
      const county = eduData.find(item => item.fips === d.id )
      return county.bachelorsOrHigher
     })
     .on('mouseover', (event, d) => {
      const county = eduData.find(item => item.fips === d.id)
       tooltip.transition().style('opacity', 1)
       tooltip.html(
        `<p>${county.area_name}, ${county.state}: ${county.bachelorsOrHigher}%'</p>`
       )
       .attr('data-education', county.bachelorsOrHigher)
       .style("left", (event.pageX + 10) + "px")
       .style("top", (event.pageY - 30) + "px")
     })
     .on('mouseout', () => tooltip.transition().style('opacity', 0));

  const legend = svg.append('g')
    .attr('id', 'legend')
    .attr('transform', `translate(${w - 340}, 20)`)

  const x = d3.scaleLinear()
    .domain([min, max])
    .range([0, 300])
    
  const legendScale = d3.scaleLinear()
    .domain([min, max])
    .range([0, 300])
    
  const legendAxis = d3.axisBottom(legendScale)
    .tickSize(13)
    .tickValues(color.range().map(d => color.invertExtent(d)[0]))
    .tickFormat(d => Math.round(d) + '%')
    
  legend.call(legendAxis).select('.domain').remove()  
  
  legend.selectAll('rect')
        .data(color.range().map(d => color.invertExtent(d)))
        .enter()
        .append('rect')
        .attr('x', d => x(d[0]))
        .attr('width', d => x(d[1]) - x(d[0]))
        .attr('height', 10)
        .attr('fill', d => color(d[0]))
  })

  
  
    