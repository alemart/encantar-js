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
 * pose-filter.ts
 * Smoothing filter for a pose
 */

import Speedy from 'speedy-vision';
import { SpeedyMatrix } from 'speedy-vision/types/core/speedy-matrix';
import { Quaternion } from './quaternion';
import { Vector3 } from './vector3';
import { OneEuroFilterForVector3s, OneEuroFilterForQuaternions } from './one-euro-filter';
import { IllegalArgumentError } from '../utils/errors';

/** Initial estimate of the sampling rate, in Hz */
const SAMPLING_RATE = 60;

/** Minimum cutoff frequency for the position - adjust to reduce jitter */
const POSITION_MINCUTOFF = 1.0;

/** Beta parameter for the position - adjust to reduce lag */
const POSITION_BETA = 1.2; // 0.8;

/** Minimum cutoff frequency for the orientation - adjust to reduce jitter */
const ORIENTATION_MINCUTOFF = 0.25; //0.5;

/** Beta parameter for the orientation - adjust to reduce lag */
const ORIENTATION_BETA = (180 / Math.PI) * 0.03; //0.05;





/**
 * Smoothing filter for a pose
 */
export class PoseFilter
{
    /** position filter */
    private _positionFilter: OneEuroFilterForVector3s;

    /** orientation filter */
    private _orientationFilter: OneEuroFilterForQuaternions;

    /** position helper */
    private _position: Vector3;

    /** orientation helper */
    private _orientation: Quaternion;




    /**
     * Constructor
     */
    constructor()
    {
        this._position = new Vector3();
        this._orientation = new Quaternion();

        this._positionFilter = new OneEuroFilterForVector3s(SAMPLING_RATE);
        this._positionFilter.beta = POSITION_BETA;
        this._positionFilter.minCutoff = POSITION_MINCUTOFF;

        this._orientationFilter = new OneEuroFilterForQuaternions(SAMPLING_RATE);
        this._orientationFilter.beta = ORIENTATION_BETA;
        this._orientationFilter.minCutoff = ORIENTATION_MINCUTOFF;
    }

    /**
     * Reset the filter
     */
    reset(): void
    {
        this._positionFilter.reset();
        this._orientationFilter.reset();
    }

    /**
     * Feed the filter with a sample
     * @param sample 3x4 [ R | t ] matrix
     * @param timestamp in seconds
     * @returns true on success
     */
    feed(sample: SpeedyMatrix, timestamp: number = performance.now() * 0.001): boolean
    {
        const data = sample.read();

        // sanity check
        if(sample.rows != 3 || sample.columns != 4)
            throw new IllegalArgumentError();

        // discard invalid samples
        if(Number.isNaN(data[0] * data[9])) // rotation, translation
            return false;

        // read the sample
        this._position._set(data[9], data[10], data[11]);
        this._orientation._fromRotationMatrix(sample.block(0, 2, 0, 2));

        // feed the internal filters
        this._positionFilter.filter(this._position, timestamp);
        this._orientationFilter.filter(this._orientation, timestamp);

        // done!
        return true;
    }

    /**
     * Get a filtered pose
     * @returns a 3x4 [ R | t ] matrix
     */
    output(): SpeedyMatrix
    {
        // read the filtered position and orientation
        const p = this._position._copyFrom(this._positionFilter.value);
        const q = this._orientation._copyFrom(this._orientationFilter.value);

        // convert to matrix form and return
        const entries = q._toRotationMatrix().read();
        entries.push(p.x, p.y, p.z);
        return Speedy.Matrix(3, 4, entries);
    }
}
