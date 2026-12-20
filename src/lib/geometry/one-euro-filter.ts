/*
 * encantar.js
 * GPU-accelerated Augmented Reality library for the web
 * Copyright (C) 2022-2026 Alexandre Martins <alemartf(at)gmail.com>
 *
 * This library is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This library is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this library.  If not, see <https://www.gnu.org/licenses/>.
 *
 * one-euro-filter.ts
 * An implementation of the One Euro Filter for quaternions, vectors and numbers
 */

import { Quaternion } from './quaternion';
import { Vector3 } from './vector3';
import { Vector2 } from './vector2';
import { NotSupportedError } from '../utils/errors';

/** Default alpha for low pass filters */
const DEFAULT_ALPHA = 1; // identity filter

/** Default beta coefficient (slope of the cutoff frequency) */
const DEFAULT_BETA = 0; // no slope = constant cutoff frequency

/** Default minimum cutoff frequency in Hz */
const DEFAULT_MINCUTOFF = 1;

/** Default cutoff frequency in Hz used in the filter of the derivative of the signal */
const DEFAULT_DCUTOFF = 1;

/** Minimum frequency in Hz */
const MIN_FREQUENCY = 1e-6;

/** Minimum delta time in seconds */
const MIN_DELTATIME = 1e-5;

/** Two pi */
const TWO_PI = 2.0 * Math.PI;

/** Helper type */
type Constructor<T> = new (...args: any[]) => T;




/**
 * This adapter/wrapper adds filtering utilities to objects
 */
interface Filterable<T>
{
    /**
     * The wrapped object
     */
    get value(): T;

    /**
     * Compute the magnitude of the wrapped object
     * @returns a non-negative number
     */
    magnitude(): number;

    /**
     * Reset the wrapped object
     * @returns this
     */
    reset(): this;

    /**
     * Copy src into the wrapped object
     * @return this
     */
    copyFrom(src: T): this;

    /**
     * Interpolate
     * @param src
     * @param dest
     * @param t interpolation factor (0 maps to src and 1 maps to dest)
     * @returns this, with the result stored in the wrapped object
     */
    interpolate(src: T, dest: T, t: number): this;

    /**
     * Estimate the derivative ("velocity") at the current time
     * @param curr
     * @param prev
     * @param dt delta time, a positive number
     * @returns this, with the result stored in the wrapped object
     */
    differentiate(curr: T, prev: T, dt: number): this;
}

/**
 * Wrapped floating point number
 */
class FilterableNumber implements Filterable<number>
{
    private _value: number = 0;

    get value(): number
    {
        return this._value;
    }

    magnitude(): number
    {
        return Math.abs(this._value);
    }

    reset(): this
    {
        this._value = 0;
        return this;
    }

    copyFrom(src: number): this
    {
        this._value = src;
        return this;
    }

    interpolate(src: number, dest: number, t: number): this
    {
        // linear interpolation
        //t = Math.max(0, Math.min(t, 1)); // clamped in LowPassFilter
        this._value = src * (1 - t) + dest * t;
        return this;
    }

    differentiate(curr: number, prev: number, dt: number): this
    {
        this._value = (curr - prev) / dt;
        return this;
    }
}

/**
 * Wrapped 2D vector
 */
/*
class FilterableVector2 implements Filterable<Vector2>
{
    private _value: Vector2 = new Vector2(0, 0);

    get value(): Vector2
    {
        return this._value;
    }

    magnitude(): number
    {
        return this._value.length();
    }

    reset(): this
    {
        this._value._set(0, 0);
        return this;
    }

    copyFrom(src: Vector2): this
    {
        this._value._copyFrom(src);
        return this;
    }

    interpolate(src: Vector2, dest: Vector2, t: number): this
    {
        // linear interpolation
        this._value._copyFrom(src)._lerp(dest, t);
        return this;
    }

    differentiate(curr: Vector2, prev: Vector2, dt: number): this
    {
        this._value._copyFrom(curr)._subtract(prev)._scale(1.0 / dt);
        return this;
    }
}
*/

/**
 * Wrapped 3D vector
 */
class FilterableVector3 implements Filterable<Vector3>
{
    private _value: Vector3 = new Vector3(0, 0, 0);

    get value(): Vector3
    {
        return this._value;
    }

    magnitude(): number
    {
        return this._value.length();
    }

    reset(): this
    {
        this._value._set(0, 0, 0);
        return this;
    }

    copyFrom(src: Vector3): this
    {
        this._value._copyFrom(src);
        return this;
    }

    interpolate(src: Vector3, dest: Vector3, t: number): this
    {
        // linear interpolation
        this._value._copyFrom(src)._lerp(dest, t);
        return this;
    }

    differentiate(curr: Vector3, prev: Vector3, dt: number): this
    {
        this._value._copyFrom(curr)._subtract(prev)._scale(1.0 / dt);
        return this;
    }
}

/**
 * Wrapped quaternion of length 1
 */
class FilterableUnitQuaternion implements Filterable<Quaternion>
{
    private _value: Quaternion = new Quaternion(0, 0, 0, 1);

    get value(): Quaternion
    {
        return this._value;
    }

    magnitude(): number
    {
        return 1;
    }

    reset(): this
    {
        this._value._set(0, 0, 0, 1);
        return this;
    }

    copyFrom(src: Quaternion): this
    {
        this._value._copyFrom(src)._normalize();
        return this;
    }

    interpolate(src: Quaternion, dest: Quaternion, t: number): this
    {
        // spherical linear interpolation between two unit quaternions
        this._value._copyFrom(src)._slerp(dest, t);
        return this;
    }

    differentiate(curr: Quaternion, prev: Quaternion, dt: number): this
    {
        throw new NotSupportedError();
        return this;
    }
}

/**
 * This wraps a scalar: the magnitude of the derivative of a unit quaternion.
 * Its unit is rad/s
 */
class FilterableDerivativeOfUnitQuaternion implements Filterable<Quaternion>
{
    private _value: Quaternion = new Quaternion(0, 0, 0, 0);

    get value(): Quaternion
    {
        return this._value;
    }

    magnitude(): number
    {
        return Math.abs(this._value.w);
    }

    reset(): this
    {
        this._value._set(0, 0, 0, 0);
        return this;
    }

    copyFrom(src: Quaternion): this
    {
        this._value._set(0, 0, 0, src.w);
        return this;
    }

    interpolate(src: Quaternion, dest: Quaternion, t: number): this
    {
        // linear interpolation between two scalars
        //t = Math.max(0, Math.min(t, 1)); // clamped in LowPassFilter
        this._value._set(0, 0, 0, src.w * (1 - t) + dest.w * t);
        return this;
    }

    differentiate(curr: Quaternion, prev: Quaternion, dt: number): this
    {
        /*

        Let's figure out the rotation speed.

        For 3D vectors, we have lerp: t(p - p0) + p0
        For quaternions, we have slerp: (q q0^-1)^t q0

        Curve (q q0^-1)^t is analogous to the line t(p - p0).

        Let p^ be a pure quaternion representing the 3D point p. Let's give it
        an initial rotation q0. We incrementally rotate it by dq, so that the
        resulting rotation in world space is q. Let's describe this as follows:
        dq (q0 p^ q0*) dq* = (dq q0) p^ (q0*dq*) = (dq q0) p^ (dq q0)* = q p^ q*
        Hence, dq q0 = q, meaning that the increment dq is equal to (q q0^-1).
        For t in [0,1], curve (q q0^-1)^t interpolates between 1 and (q q0^-1),
        just like the line t(p - p0) interpolates between 0 and p - p0. (Also,
        recall that q^-1 = q* holds for any unit quaternion q, and that dq and
        -dq encode the same rotation increment.)

        Let q~ be a unit quaternion. There is a pure unit quaternion u and a
        scalar r such that q~ = exp(ru) = cos(r) + u sin(r); see quaternion.ts.
        Curve q~^t = exp(ru)^t = exp(tru) = cos(tr) + u sin(tr) interpolates
        smoothly between 1 (t = 0) and q~ (t = 1). Also, |q~^t| = 1 for all t:
        |q~^t|^2 = cos(tr)^2 + |u sin(tr)|^2 = cos(tr)^2 + |u|^2 sin(tr)^2 = 1.
        We assume that input quaternions q0 and q have unit length. Therefore,
        (q q0^-1) has unit length, for |q q0^-1| = |q| |q0^-1| = |q| |q0*| = 1.
        Based on the above result, (q q0^-1)^t also has unit length for all t.

        Let c(t) be the curve (q q0^-1)^t with 0 <= t <= 1. Using the chain rule
        in the polar form of c(t), we quickly find that the derivative c'(t) of
        c(t) is a multiple of the curve itself: c'(t) = c(t) ln(q q0^-1). Hence,
        the magnitude of c'(t) is the magnitude of the logarithm of the rotation
        increment dq = q q0^-1. Since dq = exp(ru) for some scalar r in [0,pi]
        and pure unit quaternion u, we find |c'(t)| = |c(t)| |ln dq| = |ln dq| =
        |ru| = |r||u| = |r| = r. Note that r depends only on (q q0^-1). It does
        not depend on t. Similarly, the derivative of t(p - p0) is (p - p0). It
        also does not depend on t. Additionally, the length of the arc between
        q0 and q is the integral { |c'(t)| dt } evaluated from t = 0 to t = 1,
        which gives r. This is what I expect for a hypersphere of unit radius.
        (Note: we limit r to [0,pi] instead of [0,2pi) because exp((r+pi)u) =
        cos(r+pi) + u sin(r+pi) = -cos(r) - u sin(r) = -exp(ru) = -dq, and -dq
        represents the same rotation as dq. We'll limit this interval further.)

        Let h be the min. angle between q and q0. Let's check if h = r. Since
        unit quaternions q0 and -q0 encode the same rotation, let's pick q0 such
        that the dot product <q,q0> is non-negative. This means that <q,q0> =
        cos h >= 0. Also, h = acos(<q,q0>) >= 0. Thus, we pick 0 <= h <= pi/2.
        Now take the product dq = (q q0^-1) = q q0*. Its real part is (qw q0w) -
        (qx*(-q0x) + qy*(-q0y) + qz*(-q0z)) = qx q0x + qy q0y + qz q0z + qw q0w
        = <q,q0> = cos h. Since dq = exp(ru) = cos r + u sin r as above, its
        real part is also cos r. Hence, cos r = cos h >= 0. Furthermore, since
        cos(x) = cos(-x) for all x and h, r >= 0, we get h = r = |ln dq|. (Note:
        it's numerically better to compute h in this way, as acos is numerically
        unstable around the edges. h = |ln dq| can be computed as atan2(y,x),
        with y = |vec(dq)| = |(dq-dq*)/2| and x = real(dq) = (dq+dq*)/2.)

        Let's define dphi = 2 |ln dq|. Recall that dq encodes a rotation of dphi
        radians around axis dv = vec(dq) / |vec(dq)|. An immediate calculation
        shows that 0 <= dphi <= pi. (This makes sense: q and q0 were chosen to
        be in the same hemisphere.) Angle dphi works just like the distance dp =
        |p - p0| in 3D. The angular velocity is dv scaled by the angular speed.
        The angular speed is the ratio dphi / dt.

        (If vec(dq) = 0, then q = q0 with no angular velocity. In this case,
        dq = exp(ru) = cos r + u sin r = cos r = 1, since |dq| = 1 and <q,q0> is
        non-negative. So, 1 = dq = q q0^-1 means that q = q0 and dphi = 0.)

        */

        this._value
        ._copyFrom(prev)                          // q0
        ._scale(curr._dot(prev) >= 0 ? 1 : -1)    // pick the shortest path to q
        ._conjugate()                             // q0^-1 = q0*
        ._leftMultiply(curr)                      // q q0^-1 (unit quaternion)
        ._normalize()                             // just numerical niceness
        ._set(0, 0, 0, 2 * this.value._log().length() / dt); // dphi / dt

        return this;
    }
}




/* ========================================================================== */




/**
 * Exponential filter
 */
abstract class LowPassFilter<T>
{
    /** initialization flag */
    private _isInitialized: boolean;

    /** smoothing factor */
    private _alpha: number;

    /** previous output */
    private _prev: Filterable<T>;




    /**
     * Constructor
     * @param filterable a filterable
     */
    constructor(filterable: Filterable<T>)
    {
        this._alpha = DEFAULT_ALPHA;
        this._isInitialized = false;
        this._prev = filterable;
    }

    /**
     * Reset the filter
     */
    reset(): void
    {
        this._isInitialized = false;
        this._prev.reset();
    }

    /**
     * Apply the filter
     * @param sample noisy sample
     * @returns filtered sample
     */
    filter(sample: T): T
    {
        if(!this._isInitialized) {
            this._isInitialized = true;
            return this._prev.copyFrom(sample).value;
        }

        return this._prev.interpolate(
            this._prev.value,
            sample,
            this._alpha
        ).value;
    }

    /**
     * The last filtered sample
     */
    get value(): T
    {
        return this._prev.value;
    }

    /**
     * The wrapper around the value
     * @internal
     */
    get _filterable(): Filterable<T>
    {
        return this._prev;
    }

    /**
     * Smoothing factor in [0,1]
     * 0 maps to the previous filtered output
     * 1 maps to the new sample
     */
    get alpha(): number
    {
        return this._alpha;
    }

    set alpha(value: number)
    {
        this._alpha = Math.max(0, Math.min(+value, 1));
    }
}

/**
 * Low-pass filter for floating point numbers
 */
export class LowPassFilterForNumbers extends LowPassFilter<number>
{
    constructor()
    {
        super(new FilterableNumber());
    }
}

/**
 * Low-pass filter for 2D vectors
 */
/*
export class LowPassFilterForVector2s extends LowPassFilter<Vector2>
{
    constructor()
    {
        super(new FilterableVector2());
    }
}
*/

/**
 * Low-pass filter for 3D vectors
 */
export class LowPassFilterForVector3s extends LowPassFilter<Vector3>
{
    constructor()
    {
        super(new FilterableVector3());
    }
}

/**
 * Low-pass filter for unit quaternions
 */
export class LowPassFilterForQuaternions extends LowPassFilter<Quaternion>
{
    constructor()
    {
        super(new FilterableUnitQuaternion());
    }
}

/**
 * Low-pass filter for derivatives of unit quaternions
 */
class LowPassFilterForDerivativesOfQuaternions extends LowPassFilter<Quaternion>
{
    constructor()
    {
        super(new FilterableDerivativeOfUnitQuaternion());
    }
}




/* ========================================================================== */




/**
 * One Euro Filter
 */
abstract class OneEuroFilter<T>
{
    /** initialization flag */
    private _isInitialized: boolean;

    /** time in seconds indicating when the last sample was collected */
    private _lastTime: number | undefined;

    /** the inverse, in seconds, of the current estimate of the sampling rate */
    private _deltaTime: number;

    /** maximum delta time: use it if timestamps are noisy */
    private _maxDeltaTime: number | undefined;

    /** initial estimate of the sampling rate (Hz) */
    private _samplingFrequencyEstimate: number;

    /** beta coefficient: used to reduce lag */
    private _beta: number;

    /** minimum cutoff frequency (Hz): used to reduce jitter */
    private _minCutoff: number;

    /** cutoff frequency (Hz) of the filter for the derivative */
    private _dCutoff: number;

    /** estimate of the derivative of the signal at the current time */
    private _derivative: Filterable<T>;

    /** low-pass filter for the derivative of the signal */
    private _derivativeFilter: LowPassFilter<T>;

    /** low-pass filter for the signal */
    private _filter: LowPassFilter<T>;




    /**
     * Constructor
     * @param filter a filter for the signal
     * @param derivativeFilter a filter for the derivative of the signal
     * @param samplingFrequency an estimate of the sampling frequency in Hz
     * @param beta beta coefficient, used to reduce lag
     * @param minCutoff minimum cutoff frequency in Hz, used to reduce jitter
     * @param dCutoff cutoff frequency of the derivative, in Hz
     */
    constructor(filter: LowPassFilter<T>, derivativeFilter: LowPassFilter<T>, samplingFrequency: number, beta: number = DEFAULT_BETA, minCutoff: number = DEFAULT_MINCUTOFF, dCutoff: number = DEFAULT_DCUTOFF)
    {
        this._isInitialized = false;
        this._beta = Math.max(0, +beta);
        this._minCutoff = Math.max(MIN_FREQUENCY, +minCutoff);
        this._dCutoff = Math.max(MIN_FREQUENCY, +dCutoff);
        this._samplingFrequencyEstimate = Math.max(MIN_FREQUENCY, +samplingFrequency);
        this._deltaTime = 1.0 / this._samplingFrequencyEstimate;
        this._maxDeltaTime = undefined;
        this._lastTime = undefined;
        this._filter = filter;
        this._derivativeFilter = derivativeFilter;
        this._derivative = new (this._derivativeFilter._filterable.constructor as Constructor<Filterable<T>>);
    }

    /**
     * Reset the filter
     */
    reset(): void
    {
        this._isInitialized = false;
        this._lastTime = undefined;
        this._deltaTime = 1.0 / this._samplingFrequencyEstimate;
        this._derivative.reset();
        this._derivativeFilter.reset();
        this._filter.reset();
    }

    /**
     * Apply the filter
     * @param sample noisy sample
     * @param timestamp in seconds
     * @returns filtered sample
     */
    filter(sample: T, timestamp?: number): T
    {
        // update delta time
        if(timestamp !== undefined && this._lastTime !== undefined) {
            if(timestamp > this._lastTime)
                this._deltaTime = timestamp - this._lastTime;
            //else throw new RangeError(); // forgive really noisy timestamps?
        }
        this._lastTime = timestamp;
        if(this._maxDeltaTime !== undefined && this._deltaTime > this._maxDeltaTime)
            this._deltaTime = this._maxDeltaTime;

        // compute and filter the derivative of the signal
        if(!this._isInitialized) {
            this._isInitialized = true;
            this._derivative.reset();
        }
        else
            this._derivative.differentiate(sample, this._filter.value, this._deltaTime);

        this._derivativeFilter.alpha = this._findAlpha(this._dCutoff);
        this._derivativeFilter.filter(this._derivative.value);

        // filter the signal
        const speed = this._derivativeFilter._filterable.magnitude(); // speed >= 0
        const cutoff = this._minCutoff + this._beta * speed; // the higher the speed, the higher the cutoff frequency and the alpha
        this._filter.alpha = this._findAlpha(cutoff);
        return this._filter.filter(sample);
    }

    /**
     * The last filtered sample
     */
    get value(): T
    {
        return this._filter.value;
    }

    /**
     * Beta coefficient (slope of the cutoff frequency): used to reduce lag
     */
    get beta(): number
    {
        return this._beta;
    }

    set beta(value: number)
    {
        this._beta = Math.max(0, +value);
    }

    /**
     * Minimum cutoff frequency (Hz): used to reduce jitter
     */
    get minCutoff(): number
    {
        return this._minCutoff;
    }

    set minCutoff(value: number)
    {
        this._minCutoff = Math.max(MIN_FREQUENCY, +value);
    }

    /**
     * Cutoff frequency (Hz) for the derivative of the signal
     */
    get dCutoff(): number
    {
        return this._dCutoff;
    }

    set dCutoff(value: number)
    {
        this._dCutoff = Math.max(MIN_FREQUENCY, +value);
    }

    /**
     * Sampling frequency (Hz). We use an estimate if timestamps are unavailable
     */
    get samplingFrequency(): number
    {
        return 1.0 / this._deltaTime;
    }

    /*set samplingFrequency(value)
    {
        this._samplingFrequencyEstimate = Math.max(MIN_FREQUENCY, +value);
        this._deltaTime = 1.0 / this._samplingFrequencyEstimate;
    }*/

    /**
     * Sampling frequency limit (Hz). Use it if timestamps are noisy
     */
    get samplingFrequencyLimit(): number | undefined
    {
        if(this._maxDeltaTime === undefined)
            return undefined;

        return 1.0 / this._maxDeltaTime;
    }

    set samplingFrequencyLimit(value: number | undefined)
    {
        if(value === undefined)
            this._maxDeltaTime = undefined;
        else
            this._maxDeltaTime = Math.max(1.0 / Math.max(MIN_FREQUENCY, +value), MIN_DELTATIME);
    }

    /**
     * Find a suitable alpha for the current sampling frequency
     * @param cutoffFrequency in Hz
     * @returns alpha for the exponential filter
     */
    private _findAlpha(cutoffFrequency: number): number
    {
        // x is (2*pi) * (cutoffFrequency / samplingFrequency)
        // we assume that both cutoffFrequency and deltaTime are positive, so
        // that 0 < alpha = x/(x+1) < 1
        const x = TWO_PI * cutoffFrequency * this._deltaTime;
        return x / (x + 1);
    }
}

/**
 * One Euro Filter for floating point numbers
 */
export class OneEuroFilterForNumbers extends OneEuroFilter<number>
{
    constructor(samplingFrequency: number, beta?: number, minCutoff?: number, dCutoff?: number)
    {
        super(new LowPassFilterForNumbers(), new LowPassFilterForNumbers(), samplingFrequency, beta, minCutoff, dCutoff);
    }
}

/**
 * One Euro Filter for 2D vectors
 */
/*
export class OneEuroFilterForVector2s extends OneEuroFilter<Vector2>
{
    constructor(samplingFrequency: number, beta?: number, minCutoff?: number, dCutoff?: number)
    {
        super(new LowPassFilterForVector2s(), new LowPassFilterForVector2s(), samplingFrequency, beta, minCutoff, dCutoff);
    }
}
*/

/**
 * One Euro Filter for 3D vectors
 */
export class OneEuroFilterForVector3s extends OneEuroFilter<Vector3>
{
    constructor(samplingFrequency: number, beta?: number, minCutoff?: number, dCutoff?: number)
    {
        super(new LowPassFilterForVector3s(), new LowPassFilterForVector3s(), samplingFrequency, beta, minCutoff, dCutoff);
    }
}

/**
 * One Euro Filter for unit quaternions
 */
export class OneEuroFilterForQuaternions extends OneEuroFilter<Quaternion>
{
    constructor(samplingFrequency: number, beta?: number, minCutoff?: number, dCutoff?: number)
    {
        super(new LowPassFilterForQuaternions(), new LowPassFilterForDerivativesOfQuaternions(), samplingFrequency, beta, minCutoff, dCutoff);
    }
}
