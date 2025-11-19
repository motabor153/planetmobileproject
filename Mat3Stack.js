/**
 * @author Zachary Wartell
 * @version 1.x-4
 * @file Implements class Mat3Stack
*/

/**
 * @author Zachary Wartell 
 * @description Mat3Stack mimics the classic OpenGL Matrix Stack functions described in:
 *    {@link http://www.glprogramming.com/red/chapter03.html#name6}
 *    
 * Mat3Stack, however, is only a stack of 3x3 matrices not 4x4 and hence used for 2D graphics.
 *
 */
class Mat3Stack
{
    /**
     * @author Zachary Wartell
     * @description Construct Mat3Stack. Argument 'gl' must be a valid WebGLContext
     * 
     * @param {Object} gl - valid GL context
     */    
    constructor (gl)
    {
        this.array = new Array();
        this.array.push(new Mat3());
        this.u_modelView = null;
        this.gl = gl;
    }

    /**
     * @author Zachary Wartell
     * @description Assign the GLSL Uniform mat3 variable, u_modelView, the top Mat3 on this Mat3Stack.
     *
     * This method must be called whereever you would set the active shader's various uniform variables.
     * See other example code included with this project.
     * @param {WebGLUniformLocaiton} u_modelView
     */
    updateShader (u_modelView)
    {
        if (!(u_modelView instanceof WebGLUniformLocation))
            throw new Error("Bad Type");
        this.gl.uniformMatrix3fv(u_modelView, false, this.array[this.array.length-1].array);
    }

    /**
     * @author Zachary Wartell
     * @description Push a copy of the current top Mat3 onto the Mat3Stack
     * @param {null}
     */
    push ()
    {
        this.array.push(new Mat3(this.array[this.array.length-1]));
    }

    /**
     * @author Zachary Wartell
     * @description Pop the current top of stack
     * @param {null}
     */
    pop ()
    {
        this.array.pop();
    }

    /** @author Zachary Wartell
     * @description set the top Mat3 to the identity matrix
     *
     * @param {null}
     */
    loadIdentity ()
    {
        this.array[this.array.length-1].setIdentity();
    }

    /** @author Zachary Wartell
     * assign (overwrite) the top Mat3 to the matrix 'matrix'
     *
     * @param {Array} - Array of 9 floats storing matrix in column-major order
     */
    loadMatrix (matrix)
    {
        this.array[this.array.length-1] = new Mat3(matrix);
    }

    /** @author Zachary Wartell
     * @description translate the top Mat3 by translation [x,y]
     *
     * @param {[x,y]} - Array with translation vector coordinates
     * @returns {undefined}
     */
    translate ()
    {
        if (this.array.length === 0)
            throw new Error("Mat3Stack: Empty");

        if (arguments[0] instanceof Array)
        {
            /* translate top matrix */
            this.array[this.array.length-1].translate(arguments[0]);
        }
        else
            throw new Error("Unsupported Type");
    }

    /** @author
     * @description scale the top Mat3 by scale matrix with scale factors [sx,sy]
     * @param {[sx,sy]}
     */
    scale ()
{
    if (this.array.length === 0)
        throw new Error("Mat3Stack: Empty");

    if (arguments[0] instanceof Array)
    {
        this.array[this.array.length-1].scale(arguments[0]);
    }
    else
        throw new Error("Unsupported Type");
}


    /** @author
     * @description rotate the top Mat3 by rotate matrix with rotation angle 'angle'
     * @param {Number : angle}
     */
    rotate ()
{
    if (this.array.length === 0)
        throw new Error("Mat3Stack: Empty");

    if (typeof arguments[0] === 'number')
    {
        this.array[this.array.length-1].rotate(arguments[0]);
    }
    else
        throw new Error("Unsupported Type");
}
}

