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
 * gizmos.ts
 * Visual cues for testing & debugging
 */

import Speedy from 'speedy-vision';
import { SpeedyPoint2 } from 'speedy-vision/types/core/speedy-point';
import { SpeedySize } from 'speedy-vision/types/core/speedy-size';
import { SpeedyMatrix } from 'speedy-vision/types/core/speedy-matrix';
import { SpeedyKeypoint, SpeedyMatchedKeypoint } from 'speedy-vision/types/core/speedy-keypoint';
import { Viewport } from '../core/viewport';
import { CameraModel } from '../geometry/camera-model';
import { Tracker, TrackerOutput } from '../trackers/tracker';
import { ImageTrackerOutput, ImageTrackerTrackableImagePlane } from '../trackers/image-tracker/image-tracker';
import { NIS_SIZE } from '../trackers/image-tracker/settings';

/** Color of each axis: (X,Y,Z) */
const AXIS_COLOR = [ '#f00', '#0f0', '#00f' ];



/**
 * Visual cues for testing & debugging
 */
export class Gizmos
{
    /** Should we render the gizmos? */
    private _visible: boolean;

    /** Gizmos renderer of Image Trackers */
    private _imageTrackerGizmos: ImageTrackerGizmos;



    /**
     * Constructor
     */
    constructor()
    {
        this._visible = false;
        this._imageTrackerGizmos = new ImageTrackerGizmos();
    }

    /**
     * Whether or not the gizmos will be rendered
     */
    get visible(): boolean
    {
        return this._visible;
    }

    /**
     * Whether or not the gizmos will be rendered
     */
    set visible(visible: boolean)
    {
        this._visible = visible;
    }

    /**
     * Render gizmos
     * @param viewport
     * @param trackers
     * @internal
     */
    _render(viewport: Viewport, trackers: Tracker[]): void
    {
        // no need to render?
        if(!this._visible)
            return;

        // render the gizmos of each tracker
        for(let i = 0; i < trackers.length; i++) {
            const tracker = trackers[i];
            if(tracker.is('image-tracker')) {
                const output = tracker._output;
                this._imageTrackerGizmos.render(viewport, output);
            }
        }
    }
}



/**
 * Gizmos renderer
 */
interface GizmosRenderer
{
    render(viewport: Viewport, output: TrackerOutput): void;
}



/**
 * Gizmos renderer of Image Trackers
 */
class ImageTrackerGizmos implements GizmosRenderer
{
    /**
     * Render gizmos
     * @param viewport viewport
     * @param output tracker output
     */
    render(viewport: Viewport, output: ImageTrackerOutput): void
    {
        const canvas = viewport._backgroundCanvas;
        const ctx = canvas.getContext('2d', { alpha: false });

        if(!ctx)
            return;

        const viewportSize = viewport._realSize;
        const keypointsNIS = output.keypointsNIS;
        const polylineNDC = output.polylineNDC;
        const camera = output.camera;
        const result = output.exports;

        // debug
        //ctx.fillStyle = '#000';
        //ctx.fillRect(0, 0, canvas.width, canvas.height);
        //ctx.clearRect(0, 0, canvas.width, canvas.height);

        // render keypoints
        if(keypointsNIS !== undefined)
            this._splitAndRenderKeypointsNIS(ctx, keypointsNIS, viewportSize);

        // render polylines
        if(polylineNDC !== undefined)
            this._renderPolylineNDC(ctx, polylineNDC, viewportSize);

        // render the axes of the 3D coordinate system
        if(camera !== undefined && result !== undefined)
            this._renderAxes(ctx, camera, viewportSize, result.tracker.imagePlane);
    }

    /**
     * Split keypoints in matched/unmatched categories and
     * render them for testing & development purposes
     * @param ctx canvas 2D context
     * @param keypoints keypoints in Normalized Image Space (NIS)
     * @param viewportSize viewport size
     * @param size base keypoint rendering size
     */
    private _splitAndRenderKeypointsNIS(ctx: CanvasRenderingContext2D, keypoints: SpeedyKeypoint[], viewportSize: SpeedySize, size = 1): void
    {
        if(keypoints.length == 0)
            return;

        if(!Object.prototype.hasOwnProperty.call(keypoints[0], '_matches')) { // hack...
            this._renderKeypointsNIS(ctx, keypoints, viewportSize, '#f00', size);
            return;
        }

        const goodMatches = [], badMatches = [];
        for(let i = 0; i < keypoints.length; i++) {
            const keypoint = keypoints[i] as SpeedyMatchedKeypoint;

            if(this._isGoodMatch(keypoint))
                goodMatches.push(keypoint);
            else
                badMatches.push(keypoint);
        }

        this._renderKeypointsNIS(ctx, badMatches, viewportSize, '#f00', size);
        this._renderKeypointsNIS(ctx, goodMatches, viewportSize, '#0f0', size);
    }

    /**
     * Check if a matched keypoint is "good enough"
     * @param keypoint matched keypoint
     * @returns a boolean
     */
    private _isGoodMatch(keypoint: SpeedyMatchedKeypoint): boolean
    {
        const GOOD_MATCH_THRESHOLD = 0.7; // the maximum match distance ratio we'll consider to be "good"
        const n = keypoint.matches.length;

        if(n > 1) {
            return (
                keypoint.matches[0].index >= 0 &&
                keypoint.matches[1].index >= 0 &&
                keypoint.matches[0].distance <= GOOD_MATCH_THRESHOLD * keypoint.matches[1].distance
            );
        }
        else if(n == 1)
            return keypoint.matches[0].index >= 0;

        return false;
    }

    /**
     * Render keypoints for testing & development purposes
     * @param ctx canvas 2D context
     * @param keypoints keypoints in Normalized Image Space (NIS)
     * @param viewportSize viewport size
     * @param color color of the rendered keypoints
     * @param size base keypoint rendering size
     */
    private _renderKeypointsNIS(ctx: CanvasRenderingContext2D, keypoints: SpeedyKeypoint[], viewportSize: SpeedySize, color = 'red', size = 1): void
    {
        const sx = viewportSize.width / NIS_SIZE;
        const sy = viewportSize.height / NIS_SIZE;

        ctx.beginPath();

        for(let i = keypoints.length - 1; i >= 0; i--) {
            const keypoint = keypoints[i];
            const x = (keypoint.x * sx + 0.5) | 0;
            const y = (keypoint.y * sy + 0.5) | 0;
            const r = (size * keypoint.scale + 0.5) | 0;

            ctx.rect(x-r, y-r, 2*r, 2*r);
        }

        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    /**
     * Render a polyline for testing & development purposes
     * @param ctx canvas 2D context
     * @param polyline vertices in NDC
     * @param viewportSize viewport size
     * @param color color of the rendered polyline
     * @param lineWidth
     */
    private _renderPolylineNDC(ctx: CanvasRenderingContext2D, polyline: SpeedyPoint2[], viewportSize: SpeedySize, color = '#0f0', lineWidth = 2): void
    {
        const n = polyline.length;
        const w = viewportSize.width;
        const h = viewportSize.height;

        if(n == 0)
            return;

        ctx.beginPath();
        ctx.moveTo((polyline[n-1].x * 0.5 + 0.5) * w, (polyline[n-1].y * -0.5 + 0.5) * h);
        for(let j = 0; j < n; j++)
            ctx.lineTo((polyline[j].x * 0.5 + 0.5) * w, (polyline[j].y * -0.5 + 0.5) * h);
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }

    /**
     * Render the axes of a 3D coordinate system
     * @param ctx canvas 2D context
     * @param camera camera model
     * @param viewportSize viewport size
     * @param lineWidth
     */
    private _renderAxes(ctx: CanvasRenderingContext2D, camera: CameraModel, viewportSize: SpeedySize, imagePlane: ImageTrackerTrackableImagePlane = 'xy', lineWidth = 4): void
    {
        const w = viewportSize.width;
        const h = viewportSize.height;
        const iw = 1 / (camera.imageSize.width / 2);
        const ih = -1 / (camera.imageSize.height / 2);

        /*

        Multiply the 3x4 camera matrix by:

        [ 0  L  0  0 ]
        [ 0  0  L  0 ] , where L = length in normalized space of the lines
        [ 0  0  0  L ]             corresponding to the 3 axes (typically 1)
        [ 1  1  1  1 ]

        These are the homogeneous coordinates of four points. Each column of the
        resulting matrix will give us the pixel coordinates we're looking for:
        origin and axes.

        */

        const p = camera.matrix.read(), l = 1;
        const o = [ p[9], p[10], p[11] ]; // origin of the coordinate system
        const x = [ l*p[0]+p[9], l*p[1]+p[10], l*p[2]+p[11] ]; // x-axis
        const y = [ l*p[3]+p[9], l*p[4]+p[10], l*p[5]+p[11] ]; // y-axis
        const z = [ l*p[6]+p[9], l*p[7]+p[10], l*p[8]+p[11] ]; // z-axis
        const axis = [ x, y, z ], order = [ 0, 1, 2 ];

        // if the image plane is XZ, rotate the points by pi/2 around the x-axis
        if(imagePlane == 'xz') {
            axis[1] = z; axis[2] = y;
            axis[2][0] = -l*p[3]+p[9];
            axis[2][1] = -l*p[4]+p[10];
            axis[2][2] = -l*p[5]+p[11];
            order[1] = 2; order[2] = 1;
        }

        // draw each axis
        const ox = o[0] / o[2], oy = o[1] / o[2];
        for(let j = 0; j < 3; j++) {
            const i = order[j];
            const q = axis[i];
            const x = q[0] / q[2], y = q[1] / q[2];

            ctx.beginPath();
            ctx.moveTo((ox * iw * 0.5 + 0.5) * w, (oy * ih * 0.5 + 0.5) * h);
            ctx.lineTo((x * iw * 0.5 + 0.5) * w, (y * ih * 0.5 + 0.5) * h);
            ctx.strokeStyle = AXIS_COLOR[i];
            ctx.lineWidth = lineWidth;
            ctx.stroke();
        }

        //console.log("Origin",ox,oy);
    }
}