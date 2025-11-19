/**
 * @author Zachary Wartell, Jialei Li, K.R. Subrmanian
 * @version 1.x-11
 */


/*****
 *
 * GLOBALS
 *
 *****/
let lastTimestamp = null;

var debug = {showDelta : false};
let repaint;



/*****
 * 
 * MAIN
 * 
 *****/
function main() {
    /* uncomment to just run unit tests */
    const unitTest = false;
    //unitTest=true;
    if (unitTest)
    {
          Mat2_test();
          Mat3_test();
          //return;
    }

    /**
     **      Initialize WebGL Components
     **/
    const canvas = document.getElementById('webgl');

    // Get the rendering context for WebGL
    let gl = getWebGLContext(canvas);
    if (!gl) {
        console.log('Failed to get the rendering context for WebGL');
        return;
    }

    /**
     **    Initialize some test Drawable's
     **/
    const shader = new Shader2D(gl, "vertex-shader", "fragment-shader");
    const renderables = [];

    modelView2DStack = new Mat3Stack(gl);
    
    /*     
     * Student Note: the conditionally executed calls below enable calls to various
     * testing functions in Tests.js.   See each function's description for details.
     * You can enable and disable calls to these functions to test various parts of your implementation
     * of math2D.js, Mat3Stack.js and the classes in Renderable.js
     * In your final version of Planet Mobile, these test code calls would be replaced by code that creates
     * and initializes all the planet objects in their CoordinateSystem tree.
     */
    {// begin test code
    if (0)
        SimpleRenderable_test1(renderables,shader);
    if (0)
        TestStack_test1(renderables,shader);    
    if (0)
        CoordinateSystem_test1(renderables,shader,gl);
    if (0)
        CoordinateSystem_test2(renderables,shader,gl);    
    
    }// end test code

    createSolarSystem(renderables, shader, gl);


    let skeleton = true;
    if(skeleton)
    {
        document.getElementById("App_Title").innerHTML += "-Skeleton " + product_version();
    }

    /**
     **    Initialize Misc. OpenGL state
     **/
    gl.clearColor(0, 0, 0, 1);

    // Clear <canvas>
    gl.clear(gl.COLOR_BUFFER_BIT);

    /**
     **      Set Event Handlers
     **
     **  Student Note: the WebGL book uses an older syntax. The newer syntax, explicitly calling addEventListener, is preferred.
     **  See https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener
     **/
    // set event handlers buttons
    document.getElementById("PauseButton").addEventListener(
    "click",
    function () {
        paused = !paused;
        console.log("Pause:", paused ? "ON" : "OFF");
    });
                                     
                    
    // Register function (event handler) to be called on a mouse press
    canvas.addEventListener(
            "mousedown",
            function (ev) {
                handleMouseDown(ev, gl, canvas, renderables);
                });
                
                
    /**
     **   Initiate Animation Loop
     **/
    // define repaint function
    repaint = function(timestamp)
    {
        // draw and animate all objects for this frame
        if (lastTimestamp !== null) 
        {
            // update time info
            const delta = timestamp - lastTimestamp; // 'delta' = time that has past between this call and previous call to this repaint function
            lastTimestamp = timestamp;
            
            // animate everything (i.e. update geometry, positions, colors, etc. of all Renderable objects                        
            animateFrame(renderables,delta);

            // draw everything
            drawFrame(gl,renderables);  
                        
            // some debug output           
            if (debug.showDelta)
                console.log("Delta: "+delta);
        }
        lastTimestamp = timestamp;
        
        // request another call to repaint function to render next frame
        requestAnimationFrame(repaint);
    };
    // make first call to repaint function
    requestAnimationFrame(repaint);
}


/*****
 *
 * FUNCTIONS
 *
 *****/
const spinners = [];
const animatables = [];


/* @author Zachary Wartell && ..
 * This function should update all geometry, positions, transforms, colors, etc. of all Renderable objects                         
 * 
 * @param {renderables} - array of all created Shader2DRenderable objects
 * @param {delta} - time that has past since last rendered frame
 */
function animateFrame(renderables, delta)
{
    if (paused) {
        // nothing moves, but rendering still happens
        return;
    }

    const dt = delta * 0.001; // ms → seconds

    // update orientation of any CS that has an angularVelocity
    for (let i = 0; i < orbitSystems.length; ++i) {
        const cs = orbitSystems[i];
        cs.orientation += cs.angularVelocity * dt;
    }
}


/*
 * Handle mouse button press event.
 * 
 * @param {MouseEvent} ev - event that triggered event handler
 * @param {Object} gl - gl context
 * @param {HTMLCanvasElement} canvas - canvas 
 * @param {Array} renderables - Array of Drawable objects
 * @returns {undefined}
 */
function handleMouseDown(ev, gl, canvas, renderables) {
    let x = ev.clientX; // x coordinate of a mouse pointer
    let y = ev.clientY; // y coordinate of a mouse pointer
    const rect = ev.target.getBoundingClientRect();

    // Student Note: 'ev' is a MouseEvent (see https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent)
    
    // convert from canvas mouse coordinates to GL normalized device coordinates
    x = ((x - rect.left) - canvas.width / 2) / (canvas.width / 2);
    y = (canvas.height / 2 - (y - rect.top)) / (canvas.height / 2);

    console.log("click\n" +
                "  GUI: " + ev.clientX + ", " + ev.clientY + "\n" +
                "  NDC: " + x + ", " + y);
   
   // @todo test all Shape objects for selection using their point_inside method's
   // Create a vector for the mouse click in World Coordinates
    const mousePoint = new Vec2([x, y]);

    // Iterate over all coordinate systems we created
    // Iterate over all coordinate systems
    for (let i = 0; i < orbitSystems.length; i++) {
        const cs = orbitSystems[i];
        
        for (let j = 0; j < cs.shapes.length; j++) {
            const shape = cs.shapes[j];
            
            if (shape.point_inside(mousePoint)) {
                console.log("HIT! Selected object: " + shape.name);
                
                // 1. Visual Feedback (Red Color)
                shape.renderable.color.set([1.0, 0.0, 0.0, 1.0]); 

                // 2. UI Feedback (Update Text)
                // Checks if the shape has a name, otherwise defaults to "Unknown"
                const name = shape.name ? shape.name : "Unknown Object";
                document.getElementById("Selected").innerHTML = "Selected: " + name;
            }
        }
    }

   requestAnimationFrame(repaint);
}

/* @author Zachary Wartell
 * Draw all Renderable objects 
 * @param {Object} gl - WebGL context
 * @param {Array} renderables - Array of Renderable objects
 * @returns {undefined}
 */
function drawFrame(gl, renderables) {

    // Clear <canvas>
    gl.clear(gl.COLOR_BUFFER_BIT);

    // init model view stack
    //modelView2DStack.loadIdentity();
    
    // draw all Renderable objects
    for(let i=0; i<renderables.length; i++)
        renderables[i].render();    
}

// Globals for animation
const orbitSystems = [];
let paused = false;

/**
 * rootCS
 *  ├─ sunCS
 *  ├─ earthOrbitCS
 *  │    └─ earthCS
 *  │         └─ moonOrbitCS
 *  │              └─ moonCS
 *  │                   └─ debrisOrbitCS
 *  │                        └─ debrisCS
 */
function createSolarSystem(renderables, shader, gl)
{
    // ----- ROOT -----
    const rootCS = new CoordinateSystem();
    renderables.push(rootCS);

    /* ---------- SUN ---------- */
    const sunCS = new CoordinateSystem();
    rootCS.add_child(sunCS);

    const sun = new UnitDisc(gl, shader);
    sun.name = "Sun"; // <--- ADDING THIS
    sun.renderable.color.set([1.0, 0.8, 0.0, 1.0]);
    sunCS.add_shape(sun);
    sunCS.scale.x = 0.25;
    sunCS.scale.y = 0.25;

    sunCS.angularVelocity = 10;
    orbitSystems.push(sunCS);

    /* ---------- EARTH ORBIT (level 2) ---------- */
    const earthOrbitCS = new CoordinateSystem();
    rootCS.add_child(earthOrbitCS);
    // origin stays (0,0) so earth orbits around sun

    earthOrbitCS.angularVelocity = 20;   // orbit speed
    orbitSystems.push(earthOrbitCS);

    /* ---------- EARTH (level 2 body) ---------- */
    const earthCS = new CoordinateSystem();
    earthOrbitCS.add_child(earthCS);

    // distance from sun – keep it modest so we stay inside [-1,1]
    earthCS.origin.x = 0.40;
    earthCS.origin.y = 0.00;

    // non-uniform scale → slightly elliptical planet
    earthCS.scale.x = 0.12;
    earthCS.scale.y = 0.08;

    const earth = new UnitDisc(gl, shader);
    earth.name = "Earth"; // <--- ADDED THIS
    earth.renderable.color.set([0.1, 0.4, 1.0, 1.0]);
    earthCS.add_shape(earth);

    earthCS.angularVelocity = 40;        // spin on its own axis
    orbitSystems.push(earthCS);

    /* ---------- MOON ORBIT (level 3) ---------- */
    const moonOrbitCS = new CoordinateSystem();
    earthCS.add_child(moonOrbitCS);
    // origin (0,0) relative to earthCS → centered on earth

    moonOrbitCS.angularVelocity = 60;
    orbitSystems.push(moonOrbitCS);

    /* ---------- MOON (level 3 body) ---------- */
    const moonCS = new CoordinateSystem();
    moonOrbitCS.add_child(moonCS);

    moonCS.origin.x = 0.8; 
    moonCS.origin.y = 0.00;
    moonCS.scale.x = 0.3; 
    moonCS.scale.y = 0.3;

    // --- ADDING THIS ---
    moonCS.angularVelocity = 0; // Set to 0 so it doesn't break the animation loop
    orbitSystems.push(moonCS);  // Add to list so MouseDown can find it
    // ----------------

    const moon = new UnitDisc(gl, shader);
    moon.name = "Moon"; // <--- ADD THIS
    moon.renderable.color.set([0.8, 0.8, 0.8, 1.0]);
    moonCS.add_shape(moon);

    /* ---------- SPACE DEBRIS ORBIT (level 4) ---------- */
    const debrisOrbitCS = new CoordinateSystem();
    moonCS.add_child(debrisOrbitCS);
    debrisOrbitCS.angularVelocity = 30;
    orbitSystems.push(debrisOrbitCS);

    /* ---------- SPACE DEBRIS (level 4 body) ---------- */
    const debrisCS = new CoordinateSystem();
    debrisOrbitCS.add_child(debrisCS);

    // Position Debris outside Moon
    debrisCS.origin.x = 0.7;
    debrisCS.origin.y = 0.0;

    // Scale it so it is visible
    debrisCS.scale.x = 0.5;
    debrisCS.scale.y = 0.5;

    // --- NEW CODE START ---
    // 1. Set angular velocity (even if 0) to prevent NaN errors in animation
    debrisCS.angularVelocity = 100; // Make it spin fast for fun, or 0 for still
    
    // 2. IMPORTANT: Add to orbitSystems so handleMouseDown checks it!
    orbitSystems.push(debrisCS);
    // --- NEW CODE END ---

    const debris = new UnitDisc(gl, shader);
    debris.name = "Space Debris"; // <--- ADD THIS
    debris.renderable.color.set([0.0, 1.0, 0.0, 1.0]); 
    debrisCS.add_shape(debris);
}



/**
 * Converts 1D or 2D array of Number's 'v' into a 1D Float32Array.
 * @param {Number[] | Number[][]} v
 * @returns {Float32Array}
 */
function flatten(v)
{
    let n = v.length;
    let elemsAreArrays = false;

    if (Array.isArray(v[0])) {
        elemsAreArrays = true;
        n *= v[0].length;
    }

    var floats = new Float32Array(n);

    if (elemsAreArrays) {
        let idx = 0;
        for (let i = 0; i < v.length; ++i) {
            for (let j = 0; j < v[i].length; ++j) {
                floats[idx++] = v[i][j];
            }
        }
    }
    else {
        for (let i = 0; i < v.length; ++i) {
            floats[i] = v[i];
        }
    }

    return floats;
}

