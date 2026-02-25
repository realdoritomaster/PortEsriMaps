require([
  "esri/config",
  "esri/Map",
  "esri/views/MapView",
  "esri/Graphic",
  'esri/geometry/Extent'
], function (esriConfig, Map, MapView, Graphic, Extent) {
  let selectedCruise = 0;
  let selectedElement;
  let locations = [];
  let selectedLocationId = -1;
  let selectedLocationElement;
  let locationData;

  let lastMousePos = {
    x: 0,
    y: 0
  }

  esriConfig.apiKey =
    "AAPKf9b2685c9c7f49919beaf0c1ac310e27V9w2R1N_9VodjfYAhRAGd6hLEy2RucprIN853bwwTJjlXkKkQ-5k63SDM9yXvJuP";
  const map = new Map({
    basemap: "gray-vector", // Basemap layer
  });

  const view = new MapView({
    map: map,
    center: [-68.7297154, 20.4496836],
    zoom: 4.15, // scale: 72223.819286
    container: "viewDiv",
    constraints: {
      snapToZoom: false,
    },
    ui: {
      components: ["attribution"],
    },
  });

  init();
  setLocations();

  view.when(function () {
    resizeMap();
  });

  $(window).resize(function(e) {
    resizeMap();
  })

  $(window).mousemove(function(e) {
    // console.log(e.pageX)
    var curPosx = view.viewpoint.targetGeometry.latitude;
    var curPosy = view.viewpoint.targetGeometry.longitude;
    // console.log(curPosx)
    lastMousePos.x = e.pageX;
    lastMousePos.y = e.pageY;

    var magnitudeX = (e.pageX - lastMousePos.x);
    var magnitudeY = (e.pageY - lastMousePos.y);

    view.goTo()
  })

  function resizeMap() {
    const ext = maxExtent(locations);

    const xMapUnits = ext.width;
    const xUiPixels = view.width;
    console.log(xMapUnits)
    console.log(xUiPixels)
    const xConverted = xMapUnits / xUiPixels;

    const yMapUnits = ext.height;
    const yUiPixels = view.height;
    const yConverted = yMapUnits / yUiPixels;

    if (window.innerWidth < 500) {
      $("#modal").css("transform", "scale("+ .8 * (window.innerWidth/500) +")")
      const x = xConverted * 0; //1530
      const y = yConverted * ((-600) * 700/window.innerHeight);
      view.goTo(ext.expand(4).offset(x,y,0));

    } else if (window.innerWidth < 1200) {
      $("#modal").css("transform", "scale(.8)")
      const x = xConverted * 0; //1530
      const y = yConverted * ((-600) * 700/window.innerHeight);
      view.goTo(ext.expand(4).offset(x,y,0));

    } else {
      $("#modal").css("transform", "scale(1)")
      const x = xConverted * ((1000) * 1530/window.innerWidth); //1530
      const y = yConverted * 0;
      view.goTo(ext.expand(4).offset(x,y,0));

    }
    // console.log(window.innerWidth)
  }

  function maxExtent(graphics) {
    const e = graphics
      .map(g => g.geometry)
      .reduce(
        (acc, geom) => (
          {
            xmin: Math.min(acc.xmin, geom.longitude),
            ymin: Math.min(acc.ymin, geom.latitude),
            xmax: Math.max(acc.xmax, geom.longitude),
            ymax: Math.max(acc.ymax, geom.latitude)
          }
        ),
        {
          xmin: Number.MAX_SAFE_INTEGER,
          ymin: Number.MAX_SAFE_INTEGER,
          xmax: Number.MIN_SAFE_INTEGER,
          ymax: Number.MIN_SAFE_INTEGER
        }
      );
      // console.log(e)
    return new Extent(e);
  }

  function init() {
    // Inject perspective functionality script
    var head = document.getElementsByTagName('head')[0];
    var s = document.createElement('script');
    s.setAttribute("src", "perspective.js");
    head.appendChild(s);

    view.on("double-click", function (evt) {
      evt.stopPropagation();
      console.info(evt);
    });

    view.on("drag", (event) => {
      event.stopPropagation();
    });
    view.on("drag", ["Shift"], (event) => {
      event.stopPropagation();
    });

    view.on("drag", ["Shift", "Control"], (event) => {
      event.stopPropagation();
    });
    view.on("mouse-wheel", (event) => {
      event.stopPropagation();
    });
    view.on("key-down", (event) => {
      const prohibitedKeys = ["+", "-", "Shift", "_", "="];
      const keyPressed = event.key;
      if (prohibitedKeys.indexOf(keyPressed) !== -1) {
        event.stopPropagation();
      }
    });
  }

  function getDetailsById(callback) {
    var data = $.getJSON("/locations.json", function (data) {
      if (selectedLocationId != -1)
        callback(
          data.cruises[selectedLocationId[1]].locations[selectedLocationId[0]]
        );
      else callback(null);
    });
  }

  function createDetailPage() {
    getDetailsById((data) => {
      if (selectedLocationId != -1) {
        $("#details").fadeOut(200, () => {
          $("#details").html([""]);
          // console.log(data.url);
          $("#details").fadeIn();
          $("#details").append([
            `<div class="details">
              <div class="details-container">
                <img class="details-img" src="` +
                    (data.url.length <= 0
                      ? "https://media.cntraveler.com/photos/601b10219d4d66f32970a192/16:9/w_2560%2Cc_limit/1097988940"
                      : data.url) +
                    `">
                  <h1 class="details-title">` +
                    data.title +
                    `<h1/>
                  <a class="book" href="https://www.porttb.com/parking">Book Your Cruise<a/>
                  <div class="xbox"><div/>
                <img/>
              <div/>
            <div/>`,
          ]);
          $(".xbox").click((e) => {
            closeDetailPage();
          });
        });
      } else {
        closeDetailPage();
      }
    });
  }

  function closeDetailPage() {
    $("#details").fadeOut(200, () => {
      $("#details").html([""]);
      selectedLocationId = -1;

      updateListItem(selectedLocationElement)
      // refreshList(locationData);
    });
  }

  function setLocations() {
    var data = $.getJSON("/locations.json", function (data) {
      console.log(data);
      locationData = data;
      var cruiselines = [];
      $.each(data.cruises, function (i, item) {
        var arrow_color = "#AC0024";
        switch (item.cruise) {
          case "carnival":
            arrow_color = "#AC0024";
            break;
          case "celebrity":
            arrow_color = "#002148";
            break;
          case "norwegian":
            arrow_color = "#4398CD";
            break;
          case "royal-caribbean":
            arrow_color = "#005CA3";
            break;
        } 
        
        cruiselines.push(
          `<li class="cruiseline" selected="false" id="` +
            item.id +
            `"><img class="cruiseline-img" src="cruiselogos/logo-` +
            item.cruise +
            `.png"><img/><div class="down-arrow" style="border-top: 7px solid ` +
            arrow_color +
            `;"><div/></li>`
        );
      });
      $("#cruises").append(cruiselines.join(""));
      $(".cruiseline").click(function (e) {
        selectedElement
          ? (selectedElement.attributes[1].nodeValue = "false")
          : e.currentTarget;

        if (selectedElement != e.currentTarget) {
          try {
            selectedElement.firstChild.style.filter = "brightness(100%)";
            selectedElement.lastChild.style.opacity = "0";
          } catch (error) {}
          
          selectedElement = e.currentTarget;
          selectedCruise = selectedElement.attributes[2].nodeValue;
          selectedElement.attributes[1].nodeValue = "true";

          selectedElement.firstChild.style.filter = "brightness(80%)";
          selectedElement.lastChild.style.opacity = "1";
          // console.log(selectedCruise)
          switch(selectedCruise) {
            case "0": 
            $(".subtitle").html("<h3>CARNIVAL PORTS OF CALL</h3>");
            break;
            case "1": 
            $(".subtitle").html("<h3>CELEBRITY PORTS OF CALL</h3>");
            break;
            case "2": 
            $(".subtitle").html("<h3>NORWEGIAN PORTS OF CALL</h3>");
            break;
            case "3": 
            $(".subtitle").html("<h3>ROYAL CARIBBEAN PORTS OF CALL</h3>");
            break;
          }

          closeDetailPage();
          updateLocations(data);
          resizeMap();
        }
      });

      updateLocations(data);
    });
  }

  function updateLocations(data) {
    removeLocations();
    document.getElementById("locations").innerHTML = "";
    var items = [];
    console.log("created")

    $.each(data.cruises[selectedCruise].locations, function (i, item) {
      var isSelected = i + "" + selectedCruise == selectedLocationId;
      var color = isSelected ? "#0E3A6E" : "white";
      var icolor = isSelected ? "white" : "#0E3A6E";
      
      setTimeout(function() {
        items.push(
          `<li class="location" id="` +
            i +
            `" style="background-color: ` +
            color +
            `; color: ` +
            icolor +
            `; ">` +
            "<img id='pin-icon' src='cruiselogos/pin.svg'></img>" +
            item.title +
          `</li>`
        );

        $("#locations").append(items[i]);
      }, 50*i);

      createGraphic(item.coordinates.lat, item.coordinates.lng);
    });

    setTimeout(function() {
      $(".location").click(function (e) {
        selectedLocationId =
          selectedLocationId == $(this).attr("id") + selectedCruise
            ? -1
            : $(this).attr("id") + selectedCruise;

        updateListItem(this);
        createDetailPage();
      });
  
      $(".location").mouseenter(function (e) {
        $(this).children()[0].setAttribute("src", "cruiselogos/pin-white.svg");
        selectMarker($(this).attr("id"));
      });
      $(".location").mouseleave(function (e) {
        if (selectedLocationElement != this)
          $(this).children()[0].setAttribute("src", "cruiselogos/pin.svg");
        unselectMarker($(this).attr("id"));
      });
    }, 50*data.cruises[selectedCruise].locations.length + 1);
  }

  function updateListItem(data) {
    if (selectedLocationId != -1) {
      if (selectedLocationElement) {
        $(selectedLocationElement).css({
          "background-color": "white",
          "color": "#0E3A6E"
        });
        $(selectedLocationElement).children()[0].setAttribute("src", "cruiselogos/pin.svg");
      }
     
      selectedLocationElement = data;

      $(selectedLocationElement).css({
        "background-color": "#0E3A6E",
        "color": "white"
      });
      $(selectedLocationElement).children()[0].setAttribute("src", "cruiselogos/pin-white.svg");

    } else {
      if (selectedLocationElement) {
        $(selectedLocationElement).css({
          "background-color": "white",
          "color": "#0E3A6E"
        });
        $(selectedLocationElement).children()[0].setAttribute("src", "cruiselogos/pin.svg");
        selectedLocationElement = null;
      }
      
    }

  }

  function getMarkerById(id) {
    for (var i = 0; i < locations.length; i++) {
      if (id == locations[i].getAttribute("id")) return locations[i];
    }
  }

  function selectMarker(e) {
    var marker = getMarkerById(e);
    marker.symbol.url = "/icon-red-location-pin.png";
    view.graphics.add(marker);
  }

  function unselectMarker(e) {
    var marker = getMarkerById(e);
    marker.symbol.url = "/icon-blue-location-pin.png";
    view.graphics.add(marker);
  }

  function removeLocations() {
    locations.map((e) => {
      view.graphics.remove(e);
    });
    locations = [];
  }

  function createGraphic(lat, long) {
    // First create a point geometry
    var point = {
      type: "point", // autocasts as new Point()
      longitude: long,
      latitude: lat,
    };

    // Create a symbol for drawing the point
    var markerSymbol = {
      type: "simple-marker", // autocasts as new SimpleMarkerSymbol()
      color: [226, 119, 40],
    };

    // Create a graphic and add the geometry and symbol to it
    var pointGraphic = new Graphic({
      attributes: {
        id: locations.length,
      },
      geometry: point,
      symbol: {
        type: "picture-marker",
        url: "/icon-blue-location-pin.png", //custom Pin here!!!
        width: 34 * 1.5 + "px",
        height: 40 * 1.5 + "px",
      },
    });

    locations.push(pointGraphic);

    // Add the graphics to the view's graphics layer
    view.graphics.add(pointGraphic);
  }
});
