/**
 * @author Zachary Wartell &&
 * @version 1.x-6
 */

/** @author Zachary Wartell && ..
 * @description CoordinateRenderable is a abstract class. Its geometric coordinates are all measured relative to a single
 * coordinate system.  The coordinate system is described by an object of type CoordinateSystem, stored in this.parent.
*/
class CoordinateRenderable extends Renderable
{
    /** @author Zachary Wartell && ...
     * @description Construct new CoordinateRenderable Object
     **/
    constructor(shaper)
    {
        super(shaper);  // call parent class constructor
        this.parent = null;
    }
}

/** @author Zachary Wartell && ...
 * @class CoordinateSystem represents a 2d coordinate system.
 * It has child objects of type CoordinateSystem and type Shape.
 *
 * Details of the design of CoordinateSystem are described in the assignment description and related lectures.
*/
class CoordinateSystem extends CoordinateRenderable
{
    /**
     * @author Zachary Wartell && ...
     * @description Construct new CoordinateSystem Object
     */
    constructor(shader)
    {
        super(shader);  // call parent class constructor

        // these properties describe where this CoordinateSystem is relative to it's parent CoordinateSystem
        this.origin = new Vec2();       // location of origin
        this.scale = new Vec2([1,1]);   // scale factors
        this.orientation = 0.0;         // orientation (i.e. rotation)

        /* @todo add code as need to implement rest of CoordinateSystem class concepts, such as the tree structure, etc. */
        this.children = [];
        this.shapes = [];
    }

    /**
     * @author Zachary Wartell
     *
     * @description Return a Mat3 transform that maps local to parent coordinates, i.e. using the course lecture notation:
     *
     *       M
     *        parent<-local
     *
     * Remark: Method Name
     *      The method name here, "parent_from_local", is meant to be a visual approximation to something like "parent<-local"
     *      It is tempting to name this method "parent_to_local" instead, but that would be an fundamental math _error_ because the
     *      matrix that transforms "parent to local" is:
     *
     *      M
     *        local<-parent
     *
     *      which is the inverse the matrix this method is suppose to compute.
     *
     *      If JavaScript and all it's tools allowed programmers to use a left-arrow character as part of the identifier name (such Unicode character
     *      U+219x or ←), I would happily rename "parent_from_local" to be "parent←local".   But doing so at this stage in JavaScript's history
     *      has too many other problems.  So we have to live with "parent_from_local"
     *
     * @returns {Mat3}
     */
    parent_from_local ()
    {
        const M = new Mat3();
        M.setTranslate([this.origin.x,this.origin.y]);
        M.rotate(this.orientation);
        M.scale([this.scale.x,this.scale.y]);
        return M;
    }

    /**
     * @author Zachary Wartell
     *
     * @description Return a Mat3 transform that maps parent to local coordinates
     *
     * M
     * local<-parent
     *
     * @returns {Mat3}
     */
    local_from_parent ()
    {
        const M = new Mat3();
        
        // The inverse of T * R * S is S^-1 * R^-1 * T^-1
        // 1. Inverse Scale (1/x, 1/y)
        // Note: We assume scale is never 0
        M.scale([1.0 / this.scale.x, 1.0 / this.scale.y]);
        
        // 2. Inverse Rotation (negative angle)
        M.rotate(-this.orientation);
        
        // 3. Inverse Translation (negative origin)
        // We use translate to multiply the existing matrix
        M.translate([-this.origin.x, -this.origin.y]);
        
        return M;
    }

    /**
     * @author Zachary Wartell
     *
     * @description Return a Mat3 transform that maps local to world coordinates
     *
     * M
     * world<-local
     *
     * @returns {Mat3}
     */
    world_from_local ()
    {
        // Base Case: If we are the root (no parent), our parent frame IS the world frame
        // (or at least the start of it)
        if (this.parent === null) {
            return this.parent_from_local();
        }

        // Recursive Step: 
        // M_world_local = M_world_parent * M_parent_local
        
        // Get the parent's transform relative to world
        const M = this.parent.world_from_local();
        
        // Multiply by our transform relative to parent
        M.multiply(this.parent_from_local());
        
        return M;
    }

    /**
     * @author Zachary Wartell && ...
     * @description Return a Mat3 transform that maps world to local coordinates
     *
     * M
     * local<-world
     *
     * @returns {Mat3}
     */
    local_from_world ()
    {
        // Base Case: If we are the root
        if (this.parent === null) {
            return this.local_from_parent();
        }

        // Recursive Step:
        // M_local_world = M_local_parent * M_parent_world
        
        // Start with our inverse transform (local <- parent)
        const M = this.local_from_parent();
        
        // Multiply by the parent's inverse transform (parent <- world)
        M.multiply(this.parent.local_from_world());
        
        return M;
    }

    /**
     * @author Zachary Wartell && ...
     * @description Recursively traverse the tree structure rendering all children coordinate systems and all shapes.
     * @returns {undefined}
     */
    render ()
{
    // 1. Save the parent transform
    modelView2DStack.push();

    // 2. Apply this coordinate system's local transform
    //    (parent <- local) = T(origin) * R(orientation) * S(scale)
    modelView2DStack.translate([this.origin.x, this.origin.y]);
    modelView2DStack.rotate(this.orientation);                // degrees
    modelView2DStack.scale([this.scale.x, this.scale.y]);

    // 3. Render all shapes attached to THIS coordinate system
    if (this.shapes.length > 0) {
        console.log("CoordinateSystem rendering", this.shapes.length, "shapes");
    }
    for (let i = 0; i < this.shapes.length; ++i) {
        this.shapes[i].render();
    }

    // 4. Recursively render all child coordinate systems
    if (this.children.length > 0) {
        console.log("CoordinateSystem rendering", this.children.length, "children");
    }
    for (let i = 0; i < this.children.length; ++i) {
        this.children[i].render();
    }

    // 5. Restore the previous transform
    modelView2DStack.pop();
}


    /**
     * @author Zachary Wartell && ...
     * @description Attach the shape 'shape' to this CoordinateSystem's shapes
     * @param {Shape} shape
     * @returns {undefined}
     */
    add_shape(shape)
{
    // Add this shape to this coordinate system's shape list
    this.shapes.push(shape);

    // Each Shape tracks which CoordinateSystem it belongs to
    shape.parent = this;
}


    /**
     * @author Zachary Wartell && ...
     * @description Attach the CoordinateSystem 'child' to this CoordinateSystem's children
     * @param {CoordinateSystem} child
     * @returns {undefined}
     */
    add_child(child)
{
    // Add this child coordinate system to the CS tree
    this.children.push(child);

    // Set the child's parent pointer
    child.parent = this;
}


    /** @todo add other CoordinateSystem methods as needed */
}

/**
 * @author Zachary Wartell && ...
 * @class Shape is an abstract class.
 */
class Shape extends CoordinateRenderable
{
    /**
     * @author Zachary Wartell
     * @description construct new Shape
     * @param shader
     */
    constructor(shader)
{
    super(shader);  // call parent class constructor

    // pose relative to parent
    this.origin = new Vec2();         // (0,0)
    this.scale  = new Vec2([1,1]);    // (1,1)
    this.orientation = 0.0;           // degrees

    // tree structure
    this.children = [];               // child CoordinateSystems
    this.shapes   = [];               // attached Shape objects
}


    /** @author Zachary Wartell
     * @description Return whether the point 'point_wcs' given in World Coordinates is inside
     * the boundaries of this Shape
     *
     * @param {Vec2} point_wcs
     * @returns {Boolean}
     */
    point_inside (point_wcs)
    {
        throw new Error("Unimplemented abstract class method");
        return false;
    }

    /** @todo add Shape methods if needed */
}

/** @author Zachary Wartell && ...
 * @class UnitSquare
 *
 * Student Note: This is a simple example designed as a template for how to build other
 * Shape sub-classes (such as UnitDisc).
 *
*/
class UnitSquare extends Shape
{
    /** @author Zachary Wartell && ...
     * @constructor construct new UnitSquare
     *
     * @param {Object} gl - a WebGLContext object
     * @param {Object} shader - a Shader object
     */
    constructor(gl, shader)
    {
        super(); // call parent class constructor

        this.renderable = new SimpleRenderable(shader);//new Shader(gl, "vertex-shader", "fragment-shader"));
        this.renderable.vertices.push([-0.5, -0.5]);
        this.renderable.vertices.push([0.5, -0.5]);
        this.renderable.vertices.push([0.5, 0.5]);
        this.renderable.vertices.push([-0.5, -0.5]);
        this.renderable.vertices.push([-0.5, 0.5]);
        this.renderable.vertices.push([0.5, 0.5]);
        this.renderable.updateBuffers();
        this.renderable.color.set([1.0, 1.0, 1.0, 1.0]);
    }

    /** @author Zachary Wartell
     * @description Render this UnitSquare.
     * @returns {undefined}
     */
    render ()
    {
        this.renderable.render();   // calling base class render function is sufficient for UnitSquare objects
    }

    /** @author Zachary Wartell
     * @description Return whether the point 'point_wcs' given in World Coordinates is inside
     * the boundaries of this Shape.
     *
     * @param {Vec2} point_wcs
     * @returns {Boolean}
     */
    point_inside (point_wcs)
    {
        // compute point coordinate in coordinate system of .parent
        const point_lcs = new Vec3();
        point_lcs.x = point_wcs.x; point_lcs.y = point_wcs.y;  point_lcs.w = 1.0;
        if (this.parent !== null)
            point_lcs.multiply(this.parent.local_from_world());

        // perform containment test (in local coordinate space)
        //console.log("  lcs: " + point_lcs.x + ", " + point_lcs.y);
        return point_lcs.x <= 0.5 && point_lcs.x >= -0.5 &&
            point_lcs.y <= 0.5 && point_lcs.y >= -0.5;
    }
}


class UnitDisc extends Shape
{
    /**
     * @param {WebGLRenderingContext} gl
     * @param {Shader2D} shader
     */
    constructor(gl, shader)
    {
        super(); // call base class constructor

        this.renderable = new SimpleRenderable(shader);

        // ----- build disc geometry -----
        const radius = 0.5;
        const numSegments = 40;   // more segments = smoother circle

        // center of the fan
        this.renderable.vertices.push([0.0, 0.0]);

        // ring vertices around the circle
        for (let i = 0; i <= numSegments; ++i) {
            const theta = (2 * Math.PI * i) / numSegments;
            const x = radius * Math.cos(theta);
            const y = radius * Math.sin(theta);
            this.renderable.vertices.push([x, y]);
        }

        // use a triangle fan primitive
        this.renderable.primitive = gl.TRIANGLE_FAN;

        this.renderable.updateBuffers();

        // default color (you’ll change per-planet later)
        this.renderable.color.set([1.0, 1.0, 1.0, 1.0]);
    }

    /** Render this UnitDisc. */
    render ()
    {
        console.log("UnitDisc.render() called, vertices:", this.renderable.vertices.length, "color:", this.renderable.color);
        this.renderable.render();
    }

    /** * Check if a point in World Coordinates lies inside this Disc
     * @param {Vec2} point_wcs 
     */
    point_inside (point_wcs)
    {
        // 1. Convert world point to local coords
        // We use a Vec3 because our matrices are 3x3 (homogeneous coordinates)
        const point_lcs = new Vec3();
        point_lcs.x = point_wcs.x; 
        point_lcs.y = point_wcs.y; 
        point_lcs.w = 1.0;

        // Transform using the parent coordinate system's inverse matrix
        // This effectively "undoes" all the planet's rotations, scales, and orbits
        if (this.parent !== null)
            point_lcs.multiply(this.parent.local_from_world());

        // 2. Perform containment test (Circle Geometry)
        // Formula: x^2 + y^2 <= radius^2
        // The UnitDisc is built with radius 0.5
        const distSquared = (point_lcs.x * point_lcs.x) + (point_lcs.y * point_lcs.y);
        const radiusSquared = 0.5 * 0.5; // 0.25

        return distSquared <= radiusSquared;
    }
}



