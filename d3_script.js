d3.csv("data/population.csv").then(function(data) {
    d3.csv("data/housing_data.csv").then(function(housingData) {
    var cityColors = d3.scaleOrdinal()
    .domain([
        "Austin",
        "Phoenix",
        "Raleigh",
        "Nashville",
        "Charlotte",
        "Denver",
        "Chicago",
        "Detroit",
        "New York City",
        "San Francisco"
    ]).range(d3.schemeCategory10);

    data.forEach(function(d) {
        d.Year = Number(d.Year);
        d.Population = Number(d.Population);
    });
    housingData.forEach(function(d) {
        d.Year = Number(d.Year);
        d.MedianHomeValue = Number(d.MedianHomeValue);
    });

    var currentScene = 1;
    var dropdown = d3.select("#citySelect");
    var cities = [];
    data.forEach(function(d) {
        if (!cities.includes(d.City)) {
            cities.push(d.City);}});

    dropdown.selectAll("option")
        .data(cities)
        .enter()
        .append("option")
        .text(function(d) {
            return d;
        });

    function clearChart() {
        d3.select("#chart").selectAll("*").remove();
    }
    function createChart() {
        var svg = d3.select("#chart");
        var margin = {
            top: 30,
            right: 130,
            bottom: 60,
            left: 100
        };
        var width = 1000 - margin.left - margin.right;
        var height = 600 - margin.top - margin.bottom;
        var chart = svg.append("g")
            .attr(
                "transform",
                "translate(" + margin.left + "," + margin.top + ")"
            );
        return {
            chart: chart,
            width: width,
            height: height
        };
    }
    function sceneOne() {
        clearChart();
        d3.select("#citySummary").style("display", "none");
        d3.select("#sceneTitle").text("Population Growth Across U.S. Cities");
        d3.select("#cityControls").style("display", "none");

        var sceneData = data.filter(function(d) {
            return d.City !== "New York City" &&
                d.City !== "Chicago" &&
                d.City !== "Phoenix";
        });

        var chartDetails = createChart();
        var chart = chartDetails.chart;
        var width = chartDetails.width;
        var height = chartDetails.height;
        var xScale = d3.scaleLinear()
            .domain([2020, 2025])
            .range([0, width]);
        var yScale = d3.scaleLinear()
            .domain([
                d3.min(sceneData, function(d) {
                    return d.Population;
                }),
                d3.max(sceneData, function(d) {
                    return d.Population;
                })
            ]).nice().range([height, 0]);

        chart.append("g")
            .attr("transform", "translate(0," + height + ")")
            .call(
                d3.axisBottom(xScale)
                    .tickValues([2020, 2021, 2022, 2023, 2024, 2025])
                    .tickFormat(d3.format("d"))
            );
        chart.append("g")
            .call(
                d3.axisLeft(yScale)
                    .tickFormat(d3.format(","))
            );

        var groupedData = d3.group(sceneData, function(d) {
            return d.City;
        });
        var line = d3.line()
            .x(function(d) {
                return xScale(d.Year);
            })
            .y(function(d) {
                return yScale(d.Population);
            });

        groupedData.forEach(function(values, city) {
            chart.append("path")
                .datum(values)
                .attr("fill", "none")
                .attr("stroke", cityColors(city))
                .attr("stroke-width", 3)
                .attr("d", line);
            var lastValue = values[values.length - 1];

            chart.append("text")
                .attr("x", xScale(lastValue.Year) + 8)
                .attr("y", yScale(lastValue.Population))
                .attr("fill", cityColors(city))
                .attr("font-size", "12px")
                .text(city);
        });

        chart.append("text")
            .attr("x", width / 2)
            .attr("y", height + 45)
            .attr("text-anchor", "middle")
            .text("Year");

        chart.append("text")
            .attr("transform", "rotate(-90)")
            .attr("x", -height / 2)
            .attr("y", -75)
            .attr("text-anchor", "middle")
            .text("Population");
        chart.append("rect")
            .attr("x", 10)
            .attr("y", height - 85)
            .attr("width", 640)
            .attr("height", 30)
            .attr("fill", "white")
            .attr("stroke", "black");

        chart.append("text")
            .attr("x", 20)
            .attr("y", height - 65)
            .attr("font-size", "12px")
            .attr("font-weight", "bold")
            .text("San Francisco has faced a notable decline in population while Charlotte has experienced significant growth.");
    }

    function sceneTwo() {
        clearChart();
        d3.select("#citySummary").style("display", "none");
        d3.select("#sceneTitle").text("Population Growth and Housing Value");
        d3.select("#cityControls").style("display", "none");

        var sceneData = [];
        housingData.forEach(function(housing) {
            var population2020 = data.find(function(d) {
                return d.City === housing.City && d.Year === 2020;
            });
            var population2024 = data.find(function(d) {
                return d.City === housing.City && d.Year === 2024;
            });
            if (population2020 && population2024) {
                var growth =
                    ((population2024.Population - population2020.Population) /
                    population2020.Population) * 100;
                sceneData.push({
                    City: housing.City,
                    HomeValue: housing.MedianHomeValue,
                    Growth: growth
                });
            }
        });

        var chartDetails = createChart();
        var chart = chartDetails.chart;
        var width = chartDetails.width;
        var height = chartDetails.height;
        var xScale = d3.scaleLinear()
            .domain([
                d3.min(sceneData, function(d) {
                    return d.HomeValue;
                }) - 50000,
                d3.max(sceneData, function(d) {
                    return d.HomeValue;
                }) + 50000
            ]).range([0, width]);
        var yScale = d3.scaleLinear()
            .domain([
                d3.min(sceneData, function(d) {
                    return d.Growth;
                }) - 1,
                d3.max(sceneData, function(d) {
                    return d.Growth;
                }) + 1
            ]).range([height, 0]);

        chart.append("g")
            .attr("transform", "translate(0," + height + ")")
            .call(
                d3.axisBottom(xScale)
                    .tickFormat(function(d) {
                        return "$" + d3.format(".2s")(d);
                    }));

        chart.append("g")
            .call(
                d3.axisLeft(yScale)
                    .tickFormat(function(d) {
                        return d.toFixed(1) + "%";
                    })
            );
        chart.selectAll("circle")
            .data(sceneData)
            .enter()
            .append("circle")
            .attr("cx", function(d) {
                return xScale(d.HomeValue);
            })
            .attr("cy", function(d) {
                return yScale(d.Growth);
            })
            .attr("r", 7)
            .attr("fill", function(d) {
                return cityColors(d.City);
            });

        chart.selectAll(".city-label")
            .data(sceneData)
            .enter()
            .append("text")
            .attr("class", "city-label")
            .attr("x", function(d) {
                return xScale(d.HomeValue) + 9;
            })
            .attr("y", function(d) {
                if (d.City === "Nashville") {
                    return yScale(d.Growth) - 10;
                }

                return yScale(d.Growth) + 4;
            })
            .attr("font-size", "11px")
            .attr("fill", function(d) {
                return cityColors(d.City);
            })
            .text(function(d) {
                return d.City;
            });

        chart.append("text")
            .attr("x", width / 2)
            .attr("y", height + 45)
            .attr("text-anchor", "middle")
            .text("Median House Value");
        chart.append("text")
            .attr("transform", "rotate(-90)")
            .attr("x", -height / 2)
            .attr("y", -70)
            .attr("text-anchor", "middle")
            .text("Population Growth %");

        chart.append("rect")
            .attr("x", 10)
            .attr("y", height - 85)
            .attr("width", 640)
            .attr("height", 30)
            .attr("fill", "white")
            .attr("stroke", "black");

        chart.append("text")
            .attr("x", 20)
            .attr("y", height - 65)
            .attr("font-size", "12px")
            .attr("font-weight", "bold")
            .text("It can be observed that San Francisco has the highest median home value while Charlotte is on the lower end.");
}
    function sceneThree(city) {
        clearChart();
        d3.select("#citySummary").style("display", "block");

        d3.select("#sceneTitle")
            .text("Explore Individual Cities");

        d3.select("#cityControls")
            .style("display", "block");

        var cityData = data.filter(function(d) {
            return d.City === city;
        });
        var housing = housingData.find(function(d) {
            return d.City === city;
        });

        var firstPopulation = cityData[0].Population;
        var lastPopulation = cityData[cityData.length - 1].Population;
        var growth =
            ((lastPopulation - firstPopulation) /
            firstPopulation) * 100;

        d3.select("#citySummary").html(
            "<b>2025 Population:</b> " +
            lastPopulation.toLocaleString() +
            "<br><b>Population Growth:</b> " +
            growth.toFixed(1) + "%" +
            "<br><b>Median Home Value:</b> $" +
            housing.MedianHomeValue.toLocaleString()
        );

        var chartDetails = createChart();
        var chart = chartDetails.chart;
        var width = chartDetails.width;
        var height = chartDetails.height;

        var xScale = d3.scaleLinear()
            .domain([2020, 2025])
            .range([0, width]);

        var minimum = d3.min(cityData, function(d) {
            return d.Population;
        });
        var maximum = d3.max(cityData, function(d) {
            return d.Population;
        });

        var padding = (maximum - minimum) * 0.2;

        var yScale = d3.scaleLinear()
            .domain([minimum - padding, maximum + padding])
            .range([height, 0]);

        chart.append("g")
            .attr("transform", "translate(0," + height + ")")
            .call(
                d3.axisBottom(xScale)
                    .tickValues([2020, 2021, 2022, 2023, 2024, 2025])
                    .tickFormat(d3.format("d"))
            );

        chart.append("g")
            .call(
                d3.axisLeft(yScale)
                    .tickFormat(d3.format(","))
            );

        var line = d3.line()
            .x(function(d) {
                return xScale(d.Year);
            })
            .y(function(d) {
                return yScale(d.Population);
            });

        chart.append("path")
            .datum(cityData)
            .attr("fill", "none")
            .attr("stroke", cityColors(city))
            .attr("stroke-width", 3)
            .attr("d", line);

        chart.selectAll("circle")
            .data(cityData)
            .enter()
            .append("circle")
            .attr("cx", function(d) {
                return xScale(d.Year);
            })
            .attr("cy", function(d) {
                return yScale(d.Population);
            })
            .attr("r", 5)
            .attr("fill", cityColors(city))
            .on("mouseover", function(event, d) {
                d3.select("#tooltip")
                    .style("display", "block")
                    .html(
                        "<b>Year:</b> " + d.Year
                         + "<br><b>Population:</b> " + d.Population.toLocaleString()
                    );
            })
            .on("mousemove", function(event) {
                d3.select("#tooltip")
                    .style("left", event.pageX + 10 + "px")
                    .style("top", event.pageY + 10 + "px");
            })
            .on("mouseout", function() {
                d3.select("#tooltip")
                    .style("display", "none");
            });

        chart.append("text")
            .attr("x", width / 2)
            .attr("y", 20)
            .attr("text-anchor", "middle")
            .attr("font-size", "22px")
            .text(city + " Population Growth");

        chart.append("text")
            .attr("x", width / 2)
            .attr("y", height + 45)
            .attr("text-anchor", "middle")
            .text("Year");

        chart.append("text")
            .attr("transform", "rotate(-90)")
            .attr("x", -height / 2)
            .attr("y", -75)
            .attr("text-anchor", "middle")
            .text("Population");
    }

    function displayScene() {
        if (currentScene === 1) {sceneOne();}
        if (currentScene === 2) {sceneTwo();}
        if (currentScene === 3) {
            sceneThree(dropdown.property("value"));
        }
    }
    d3.select("#populationButton").on("click", function() {
        currentScene = 1;
        displayScene();
    });
    d3.select("#housingButton").on("click", function() {
        currentScene = 2;
        displayScene();
    });
    d3.select("#explorationButton").on("click", function() {
        currentScene = 3;
        displayScene();
    });

    dropdown.on("change", function() {
        if (currentScene === 3) {
            sceneThree(this.value);
        }
    });

    displayScene();
 });
});