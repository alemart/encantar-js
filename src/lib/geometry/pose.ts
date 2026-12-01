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
 * pose.ts
 * A pose represents a position and an orientation in 3D space
 */

import { Quaternion } from './quaternion';
import { Transform } from './transform';
import { Vector3 } from './vector3';



/**
 * A pose represents a position and an orientation in 3D space
 */
export class Pose
{
    /** Internal transform */
    private _transform: Transform;



    /**
     * Constructor
     * @param transform a rigid transform in a 3D space (e.g., world space, viewer space or other)
     */
    constructor(transform: Transform)
    {
        // no validation: ensuring that scale is vec3(1.0) requires decomposing the transform
        this._transform = transform;
    }

    /**
     * The position represented by the pose
     */
    get position(): Vector3
    {
        return this._transform.position;
    }

    /**
     * The orientation represented by the pose
     */
    get orientation(): Quaternion
    {
        return this._transform.orientation;
    }

    /**
     * A transform describing the position and the orientation
     * of the pose relative to the 3D space to which it belongs
     */
    get transform(): Transform
    {
        return this._transform;
    }
}
