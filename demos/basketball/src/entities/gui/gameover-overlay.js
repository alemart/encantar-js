/**
 * Magic AR Basketball Game
 * WebAR demo game of encantar.js
 *
 * @file An overlay displayed at the end of a match - 2D Graphical User Interface (GUI)
 * @author Alexandre Martins
 * @license GPL-3.0-or-later
 */

import { GUIControl } from './gui-control.js';
import { GameEvent } from '../../core/events.js';

/**
 * An overlay displayed at the end of a match
 */
export class GameOverOverlay extends GUIControl
{
    /**
     * Constructor
     * @param {BasketballGame} game
     */
    constructor(game)
    {
        super(game);
        this._observedLongDistanceShot = false;
    }

    /**
     * Create the control
     * @returns {BABYLON.GUI.Control}
     */
    _createControl()
    {
        const container = new BABYLON.GUI.Container();
        const title = new BABYLON.GUI.TextBlock();
        const rank = new BABYLON.GUI.TextBlock('rank');
        const message = new BABYLON.GUI.TextBlock('message');
        const circle = new BABYLON.GUI.Ellipse();
        const circleShadow = new BABYLON.GUI.Ellipse();
        const highlightColor = '#fff780';
        const defaultColor = 'white';
        const shadowColor = 'rgba(0, 0, 0, 0.8)';

        container.background = 'rgba(51, 51, 76, 0.75)';
        container.zIndex = 1;

        title.text = 'Rank';
        title.color = defaultColor;
        title.fontStyle = 'bold';
        title.fontSize = 80;
        title.top = '-192px';
        title.left = '0px';

        rank.text = '';
        rank.color = highlightColor;
        rank.fontStyle = 'bold';
        rank.fontSize = 96;

        message.text = '';
        message.textWrapping = true;
        message.color = defaultColor;
        message.fontSize = 56;
        message.top = '192px';
        message.left = '0px';
        message.paddingLeft = '10%';
        message.paddingRight = '10%';

        for(const text of [title, rank, message]) {
            text.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
            text.textVerticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_CENTER;
            text.fontFamily = 'sans-serif';
            text.shadowOffsetX = 2;
            text.shadowOffsetY = 4;
            text.shadowColor = shadowColor;
            text.resizeToFit = true;
            container.addControl(text);
        }

        circle.color = highlightColor;
        circleShadow.color = shadowColor;
        circleShadow.top = '4px';
        circleShadow.left = '2px';

        for(const element of [circleShadow, circle]) {
            element.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
            element.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_CENTER;
            element.width = element.height = '192px';
            element.thickness = 16;
            container.addControl(element);
        }

        return container;
    }

    /**
     * Update the entity
     * @returns {void}
     */
    update()
    {
        if(!this.control.isVisible)
            return;

        const ar = this.ar;
        if(ar.pointers.length == 0)
            return;

        const pointer = ar.pointers[0];
        if(pointer.phase == 'ended')
            this._dismiss();
    }

    /**
     * Handle an event
     * @param {GameEvent} event
     * @returns {void}
     */
    handleEvent(event)
    {
        if(event.type == 'gameover') {
            const container = this.control;
            const rank = container.getChildByName('rank');
            const message = container.getChildByName('message');

            rank.text = event.detail.rank;
            message.text = this._getMessage(event.detail.rank);

            container.isVisible = true;
        }
        else if(event.type == 'paused')
            this._dismiss();
        else if(event.type == 'restarted')
            this._observedLongDistanceShot = false;
        else if(event.type == 'scored' && !this._observedLongDistanceShot)
            this._observedLongDistanceShot = (event.detail.score > 2);
    }

    /**
     * Dismiss the Game Over screen
     * @returns {void}
     */
    _dismiss()
    {
        if(!this.control.isVisible)
            return;

        this.control.isVisible = false;
        this._broadcast(new GameEvent('gameoverdismissed'));
    }

    /**
     * Get the message to be displayed
     * @param {string} rank
     * @returns {string}
     */
    _getMessage(rank)
    {
        switch(rank) {
            case 'S':
                return 'YOU ARE A\nLEGEND!!!!!';

            case 'A+':
            case 'A':
                return 'Well done!\nYou\'re a Pro!';

            case 'B+':
                if(this._observedLongDistanceShot)
                    return 'Nice, but you\'re\nnot yet a Pro!';
                else
                    return 'A Pro shoots from\nlong distances!';

            case 'B':
                return 'You can do better!';

            case 'C':
            case 'F':
                return 'Try again!';

            default:
                return '';
        }
    }
}