import { describe, expect, it } from 'vitest';
import { centered, moveFrame, placement, type PlacementOptions } from '../src/tools/image/placement';
import { fullCrop } from '../src/tools/image-resize-crop/geometry';
import { batchSize, canvasOptions, initialBatch } from '../src/tools/image-resize-crop/batch';
import { desktopImageLimits as limits } from '../src/tools/image/limits';
import { coverFrame } from '../src/tools/image-stitcher/layout';
import { avatarImageRect, constrainFraming, initialFraming, orientFraming } from '../src/tools/avatar-cropper/avatar';

const fit: PlacementOptions = { fit: 'fit', focus: centered, noUpscale: false, padding: 0 };
const fill: PlacementOptions = { ...fit, fit: 'fill' };
const wide = fullCrop({width:1920, height:1080});
const square = {width:512, height:512};

describe('oriented source to output canvas', () => {
  it('keeps natural square pixels, uses the short edge for a crop, and checks the expanded size', () => {
    const pad = {...initialBatch(), rule:'squarePad' as const, inset:'13'};
    const size = batchSize(wide, pad, limits);
    expect(size).toEqual({width:1946,height:1946});
    expect(placement(wide,size,canvasOptions(pad)!).destination).toEqual({...wide,x:13,y:433});
    expect(batchSize(wide,{...pad,rule:'squareCrop'},limits)).toEqual({width:1080,height:1080});
    expect(batchSize(wide,{...pad,rule:'shortest',value:'540'},limits)).toEqual({width:960,height:540});
    expect(() => batchSize({width:640,height:15000},pad,limits)).toThrow();
    expect(() => batchSize(wide,{...pad,rule:'fixed',inset:'256'},limits)).toThrow();
  });

  it('distinguishes fixed target, content and a pre-existing physical crop', () => {
    const crop = {x:13,y:26,width:256,height:127};
    const canvas = {width:1024,height:1024};
    expect(placement(crop,canvas,{...fit,noUpscale:true}).destination).toEqual({x:384,y:448,width:256,height:127});
    expect(placement(wide,square,fit).destination).toEqual({x:0,y:112,width:512,height:288});
    const drawn = placement(crop,canvas,{...fill,padding:64,noUpscale:true});
    expect(drawn.source).toEqual({x:77.5,y:26,width:127,height:127});
    expect(drawn.destination).toEqual({x:64,y:64,width:896,height:896});
    expect(placement(crop,canvas,{...fit,fit:'stretch'})).toMatchObject({source:crop,destination:fullCrop(canvas)});
  });

  it('keeps the source point at the cursor, clamps drag and retains an unconstrained axis', () => {
    const anchor = {x:100,y:244};
    const focus = moveFrame(wide,square,fill,2,anchor);
    const before = placement(wide,square,fill).source;
    const after = placement(wide,square,{...fill,focus}).source;
    expect(before.x + before.width * 100/512).toBeCloseTo(after.x + after.width * 100/512);
    expect(before.y + before.height * 244/512).toBeCloseTo(after.y + after.height * 244/512);
    const edge = moveFrame(wide,square,{...fill,focus:{...centered,y:.8}},1,anchor,{x:9999,y:0});
    expect(edge.y).toBe(.8);
    expect(placement(wide,square,{...fill,focus:edge}).source.x).toBeCloseTo(0);
    const small = moveFrame(wide,square,fit,.5);
    expect(placement(wide,square,{...fit,focus:small}).destination).toEqual({x:128,y:184,width:256,height:144});
  });

  it('keeps Fit inside and Fill covered for odd, tiny, tall and wide images at every alignment', () => {
    for (const [width,height] of [[1,1],[1,15000],[511,777],[1920,1080],[4096,1]]) {
      const crop = {x:9,y:7,width,height};
      for (const canvas of [square,{width:3,height:7},{width:1,height:1}]) {
        for (const x of [0,.5,1]) for (const y of [0,.5,1]) {
          const focus = {x,y,zoom:1};
          const {destination:d} = placement(crop,canvas,{...fit,focus});
          expect(d.x).toBe(Math.floor((canvas.width-d.width)*x));
          expect(d.y).toBe(Math.floor((canvas.height-d.height)*y));
          expect(d.x+d.width).toBeLessThanOrEqual(canvas.width);
          expect(d.y+d.height).toBeLessThanOrEqual(canvas.height);
          const {destination,source:s} = placement(crop,canvas,{...fill,focus:{x,y,zoom:2.25}});
          expect(destination).toEqual(fullCrop(canvas));
          expect(s.x).toBeCloseTo(crop.x + (width-s.width)*x);
          expect(s.y).toBeCloseTo(crop.y + (height-s.height)*y);
          expect(s.width/s.height).toBeCloseTo(canvas.width/canvas.height);
        }
      }
    }
    for (const padding of [NaN, Infinity, -1, .2, 256]) expect(() => placement(wide,square,{...fit,padding})).toThrow();
  });

  it('preserves Stitcher overflow fractions even when they differ from source focus', () => {
    const focus = { x:.2,y:.8,zoom:2 };
    const cell = {x:42,y:16,width:540,height:540};
    expect(coverFrame({crop:wide,focus},cell)).toEqual({
      x:1380,y:540,view:{x:276,y:432,width:540,height:540},
      bounds:{x:-234,y:-416,width:1920,height:1080},
    });
  });

  it('maps an off-center position with quarter turns and local flips', () => {
    const start = {...initialFraming,x:.25};
    const rotated = orientFraming(start,{...start,angle:90});
    expect(rotated.x).toBeCloseTo(0);
    expect(rotated.y).toBeCloseTo(.25);
    expect(orientFraming(rotated,{...rotated,flipX:true}).y).toBeCloseTo(-.25);
  });

  it('fits the whole rotated avatar in Padding at base zoom', () => {
    for (const angle of [0,45,90,180,270]) {
      const frame = constrainFraming(wide,{...initialFraming,composition:'padding',angle});
      const image = avatarImageRect(wide,frame);
      const c = Math.abs(Math.cos(angle*Math.PI/180)), s = Math.abs(Math.sin(angle*Math.PI/180));
      expect(Math.max(c*image.width+s*image.height,s*image.width+c*image.height)).toBeCloseTo(1);
      expect(image.height/image.width).toBeCloseTo(9/16);
    }
  });
});
