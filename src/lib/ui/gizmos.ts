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
import { Tracker, TrackerOutput } from '../trackers/tracker';
import { ImageTrackerOutput, ImageTrackerResult } from '../trackers/image-tracker/image-tracker';
import { NIS_SIZE } from '../trackers/image-tracker/settings';

/** Color of each axis: (X,Y,Z) */
const AXES_COLOR = [ '#f00', '#0f0', '#00f' ];

/** Thickness of each axis */
const AXES_THICKNESS = 4;

/** Four points in homogeneous coordinates; canonical base */
const AXES_POINTS = Speedy.Matrix(4, 4, [
    0, 0, 0, 1,
    1, 0, 0, 1,
    0, 1, 0, 1,
    0, 0, 1, 1
]);

/** A helper permutation */
const AXES_ORDER = [0, 1, 2];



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
        const viewportSize = viewport._realSize;
        const canvas = viewport._backgroundCanvas;
        const ctx = canvas.getContext('2d', { alpha: false });

        if(!ctx)
            return;

        /*
        // debug
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        */

        // render keypoints
        const keypointsNIS = output.keypointsNIS;
        if(keypointsNIS !== undefined)
            this._splitAndRenderKeypointsNIS(ctx, keypointsNIS, viewportSize);

        // render polylines
        const polylineNDC = output.polylineNDC;
        if(polylineNDC !== undefined)
            this._renderPolylineNDC(ctx, polylineNDC, viewportSize);

        // render the axes of the 3D coordinate system
        const result = output.exports;
        if(result !== undefined)
            this._renderAxes(ctx, result, viewportSize);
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
     * @param result result of the Image Tracker
     * @param viewportSize viewport size
     */
    private _renderAxes(ctx: CanvasRenderingContext2D, result: ImageTrackerResult, viewportSize: SpeedySize): void
    {
        if(result.trackables.length == 0)
            return;

        // map points from local space to clip space
        const points = AXES_POINTS;
        const modelMatrix = result.trackables[0].pose.transform.matrix;
        const viewMatrix = result.viewer.pose.viewMatrix;
        const projectionMatrix = result.viewer.view.projectionMatrix;
        const modelViewProjection = projectionMatrix.times(viewMatrix.times(modelMatrix));
        const projectedPoints = Speedy.Matrix(modelViewProjection.times(points));
        
        // map points from clip space to viewport space, i.e.,
        // -1 <= x,y,z <= 1 --> x in [0,w]; y in [0,h]; z in [0,1]
        const w = viewportSize.width / 2,
              h = viewportSize.height / 2,
              p = projectedPoints.read();

        for(let col4 = 0; col4 < 16; col4 += 4) {
            //for(let row = 0; row < 4; row++)
            for(let row = 0; row < 3; row++)
                p[row+col4] /= p[3+col4];
            p[0+col4] *= w; p[0+col4] += w;
            p[1+col4] *= -h; p[1+col4] += h;
            //p[2+col4] *= 0.5; p[2+col4] += 0.5;

            /* note: mapping z to [0,1] or mapping the homogeneous row to 1 is
               not strictly needed, unless we want a pretty matrix */
        }

        // figure out the draw order
        // the order differs according to imageTracker.imagePlane
        const order = AXES_ORDER.sort((a, b) => {
            const za = p[2+((1+a)*4)], zb = p[2+((1+b)*4)];
            return +(za < zb) - +(za > zb);
        });

        // draw each axis
        const ox = p[0], oy = p[1]; // origin
        for(let j = 0; j < 3; j++) {
            const i = order[j];
            const vx = p[0+(i+1)*4], vy = p[1+(i+1)*4];

            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.lineTo(vx, vy);
            ctx.strokeStyle = AXES_COLOR[i];
            ctx.lineWidth = AXES_THICKNESS;
            ctx.stroke();

            // add light effect
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.33)';
            ctx.lineWidth = AXES_THICKNESS / 2;
            ctx.stroke();
        }
    }
}