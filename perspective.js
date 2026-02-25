let constrain = 2500;
let mouseOverContainer = document.getElementById("container");
let ex1Layer = document.getElementById("modal");
// let details = document.getElementById("details");

function transforms(x, y, el) {
  let box = el.getBoundingClientRect();
  let calcX = -(y - box.y - (box.height / 2)) / constrain;
  let calcY = (x - box.x - (box.width / 2)) / constrain;

  el.style.boxShadow = -5*calcY*5 + "px " + 5*calcX*5 + "px " + (5 * (Math.abs(calcX+calcY)*10+1)) + "px #00000029"; //#00000029
  
  return "perspective(100px) "
    + "   rotateX("+ calcX +"deg) "
    + "   rotateY("+ calcY +"deg) "
    + (window.innerWidth < 1200 ? "scale(.8)" : "scale(1)")
};

 function transformElement(el, xyEl) {
  el.style.transform  = transforms.apply(null, xyEl);
  
}

mouseOverContainer.onmousemove = function(e) {
  if (window.innerWidth >= 1200) {
    let xy = [e.clientX, e.clientY];
    let position = xy.concat([ex1Layer]);
  
    window.requestAnimationFrame(function(){
      transformElement(ex1Layer, position);
      // transformElement(details, position)
    });
  }

};

