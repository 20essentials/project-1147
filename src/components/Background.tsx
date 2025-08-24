//@ts-nocheck
import { useBackgroundStore } from '../store/useBackgroundStore';
import '@/styles/Background.css';
import { useEffect } from 'react';


export const Background = () => {
  const {alea, segLength, lerp, intAlea } = useBackgroundStore();


  useEffect(() => {
    let canv, ctx; // canvas and context
    let maxx, maxy, lRef; // canvas dimensions
    let penCanv, penCtx;
    let pen, ac;
    let speed;
    let toggle;

    // for animation
    let messages;

    // shortcuts for Math.
    const mrandom = Math.random;
    const mfloor = Math.floor;
    const mround = Math.round;
    const mceil = Math.ceil;
    const mabs = Math.abs;
    const mmin = Math.min;
    const mmax = Math.max;

    const mPI = Math.PI;
    const mPIS2 = Math.PI / 2;
    const mPIS3 = Math.PI / 3;
    const m2PI = Math.PI * 2;
    const m2PIS3 = (Math.PI * 2) / 3;
    const msin = Math.sin;
    const mcos = Math.cos;
    const matan2 = Math.atan2;

    const mhypot = Math.hypot;
    const msqrt = Math.sqrt;

    const rac3 = msqrt(3);
    const rac3s2 = rac3 / 2;


    //------------------------------------------------------------------------

    class FilterMinMax {
      constructor() {
        this.minx = +Infinity;
        this.maxx = -Infinity;
        this.miny = +Infinity;
        this.maxy = -Infinity;
      }

      filter(p) {
        if (p.x < this.minx) this.minx = p.x;
        if (p.x > this.maxx) this.maxx = p.x;
        if (p.y < this.miny) this.miny = p.y;
        if (p.y > this.maxy) this.maxy = p.y;
      }
    } // class FilterMinMax
    //------------------------------------------------------------------------

    class Pen {
      constructor(orient) {
        const margin = 5; /* pixels beyond theoretical limits of drawing */
        const hue = intAlea(360);
        const sat = intAlea(50, 100);
        const lum = intAlea(30, 70);
        const color = `hsl(${hue} ${sat}% ${lum}%)`;
        const color2 = `hsl(${hue} ${sat}% ${mmax(lum - 20, 20)}%)`;
        const woodColor = '#cda67d';

        const size = lRef * alea(0.15, 0.3);
        const thick = size * alea(0.05, 0.1); // 1/2 width in fact
        const tipSize = thick * alea(2, 3);
        const s = msin(orient);
        const c = mcos(orient);
        const p0 = { x: 0, y: 0 }; // position of tip, relative to tip :)
        const f = new FilterMinMax();

        const p1 = { x: p0.x + tipSize * c, y: p0.x + tipSize * s };
        const p1b = { x: p0.x + size * c, y: p0.x + size * s };
        const p2 = { x: p1.x + thick * s, y: p1.y - thick * c };
        const p3 = { x: p1b.x + thick * s, y: p1b.y - thick * c };
        const p4 = { x: p1b.x - thick * s, y: p1b.y + thick * c };
        const p5 = { x: p1.x - thick * s, y: p1.y + thick * c };
        [p0, p2, p3, p4, p5].forEach(p => f.filter(p));
        const p6 = lerp(p2, p5, 0.28);
        const p7 = lerp(p3, p4, 0.28);
        const p8 = lerp(p4, p3, 0.28);
        const p9 = lerp(p5, p2, 0.28);

        const p10 = lerp(p0, p2, 0.3);
        const p11 = lerp(p0, p5, 0.3);

        const p13a = lerp(p2, p6, 0.5);
        const p14a = lerp(p6, p9, 0.5);
        const p15a = lerp(p5, p9, 0.5);

        const p13b = { x: p13a.x + 0.5 * thick * c, y: p13a.y + 0.5 * thick * s };
        const p14b = { x: p14a.x + 0.5 * thick * c, y: p14a.y + 0.5 * thick * s };
        const p15b = { x: p15a.x + 0.5 * thick * c, y: p15a.y + 0.5 * thick * s };

        penCanv.width = f.maxx - f.minx + 2 * margin;
        penCanv.height = f.maxy - f.miny + 2 * margin;
        penCtx.lineJoin = 'round';
        penCtx.lineCap = 'round';
        penCtx.clearRect(0, 0, penCanv.width, penCanv.height);

        penCtx.translate(-f.minx + margin, -f.miny + margin);

        penCtx.beginPath();
        penCtx.moveTo(p0.x, p0.y);
        [p2, p3, p4, p5].forEach(p => penCtx.lineTo(p.x, p.y));
        penCtx.closePath();
        penCtx.fillStyle = color;
        penCtx.fill();

        penCtx.beginPath();
        penCtx.moveTo(p2.x, p2.y);
        [p3, p7, p6].forEach(p => penCtx.lineTo(p.x, p.y));
        penCtx.closePath();
        penCtx.fillStyle = color2;
        penCtx.fill();

        penCtx.beginPath();
        penCtx.moveTo(p5.x, p5.y);
        [p4, p8, p9].forEach(p => penCtx.lineTo(p.x, p.y));
        penCtx.closePath();
        penCtx.fillStyle = color2;
        penCtx.fill();

        penCtx.beginPath();
        penCtx.moveTo(p10.x, p10.y);
        penCtx.lineTo(p2.x, p2.y);
        penCtx.quadraticCurveTo(p13b.x, p13b.y, p6.x, p6.y);
        penCtx.quadraticCurveTo(p14b.x, p14b.y, p9.x, p9.y);
        penCtx.quadraticCurveTo(p15b.x, p15b.y, p5.x, p5.y);
        penCtx.lineTo(p11.x, p11.y);
        penCtx.closePath();
        penCtx.fillStyle = woodColor;
        penCtx.fill();

        penCtx.resetTransform();

        this.tipX = -f.minx + margin;
        this.tipY = -f.miny + margin;
        this.color = color;
      } // constructor

      setAt(x, y) {
        penCanv.style.left = x - this.tipX + 'px';
        penCanv.style.top = y - this.tipY + 'px';
      } // setAt
    } //class Pen

    //------------------------------------------------------------------------

    function getBezierControlPoints(points) {
      /* we suppose all subsequences of points of length 3 do not contain duplicate points */

      const lng = points.length;

      if (lng == 2) return; // no defined bezier points.

      // tangents at points of list (but 1st and last)
      const tang = points.map((p, k) =>
        k == 0 || k == lng - 1
          ? null
          : bezierTangents(points[k - 1], p, points[k + 1])
      );

      // for 1st and last point, we build the tangent symmetrical to the closest one
      tang[0] = [null, finalTangent(points[0], points[1], tang[1][0])];
      tang[lng - 1] = [
        finalTangent(points[lng - 1], points[lng - 2], tang[lng - 2][1]),
        null
      ];

      return tang;

      function bezierTangents(p0, p1, p2) {
        const lim0 = 0.001;

        const coeff = 0.4;
        // Returns points for the two tangents surrounding p1

        const dx0 = p0.x - p1.x;
        const dy0 = p0.y - p1.y;
        const l0 = mmax(lim0, mhypot(dx0, dy0));

        const dx2 = p2.x - p1.x;
        const dy2 = p2.y - p1.y;
        const l2 = mmax(lim0, mhypot(dx2, dy2));

        let xmid = dx0 / l0 + dx2 / l2;
        let ymid = dy0 / l0 + dy2 / l2;
        const lmid = mmax(lim0, mhypot(xmid, ymid)); // sure this is not 0
        xmid /= lmid; // at unity distance on bisector of angle
        ymid /= lmid;
        // perpendicular to bissector is (ymid, -xmid)

        const lproj1 = ymid * dx0 - xmid * dy0; // length of projection of p1-p0

        const xa = p1.x + coeff * lproj1 * ymid;
        const ya = p1.y - coeff * lproj1 * xmid;

        const lproj2 = ymid * dx2 - xmid * dy2; // length of projection of p1-p2

        const xb = p1.x + coeff * lproj2 * ymid;
        const yb = p1.y - coeff * lproj2 * xmid;

        return [
          { x: xa, y: ya },
          { x: xb, y: yb }
        ];
      } // Bezier Tangents

      function finalTangent(p0, p1, p2) {
        /* to create a tangent at 1st or last point
                p0 is the final point
                p1 is the second or penultimate point
                p2 is the Bezier point associated to p1, on its p0 side
                */
        const d12 = { x: p2.x - p1.x, y: p2.y - p1.y };
        const d10 = { x: p0.x - p1.x, y: p0.y - p1.y };
        const lng10 = mhypot(d10.x, d10.y);
        const lproj = (d10.x * d12.x + d10.y * d12.y) / lng10;
        let b1 = lerp(p1, p0, lproj / lng10);
        let b2 = lerp(p0, p1, lproj / lng10);
        return { x: b2.x + p2.x - b1.x, y: b2.y + p2.y - b1.y };
      } // final tangent
    } // getBezierControlPoints

    //------------------------------------------------------------------------

    //------------------------------------------------------------------------
    //------------------------------------------------------------------------

    function createBezier1() {
      /* picks points to create a BezierCurve */

      let y1 = alea(0.2, 0.5) * lRef;
      let width0 = alea(0.4, 0.8) * lRef;
      // set to scale
      let y = 0;
      let width = width0;
      let side = intAlea(2) ? 1 : -1; // 0 or 1 for right or left

      let x = side * width * alea(0.3, 0.5);
      let points = [{ x: x, y: y }]; // 1st point
      x = (side * width) / 2;
      do {
        width = width * alea(0.6, 0.85);
        side = -side;
        x = x + side * width * alea(0.8, 1.2);
        y += ((y1 * width) / width0) * alea(0.4, 0.6);
        points.push({ x, y });
      } while (width > lRef / 30);

      //insert a 2nd and penultimate points to improve shape
      points.splice(1, 0, lerp(points[0], points[1], 0.001));
      points.splice(
        points.length - 1,
        0,
        lerp(points[points.length - 1], points[points.length - 2], 0.001)
      );
      /* changing my mind - I rotate the shape, and then translate it to a random position */
      const orient = alea(m2PI);
      const c = mcos(orient);
      const s = msin(orient);
      points = points.map(p => ({ x: c * p.x - s * p.y, y: s * p.x + c * p.y }));
      pen = new Pen(orient + mPI / 2 + alea(-mPI / 4, mPI / 4));
      // find lowest and highest x and y coordinates
      const f = new FilterMinMax();
      points.forEach(p => f.filter(p));
      // calculate offset to translate points to visible area of screen
      const offsX = alea(maxx - f.maxx + f.minx) - f.minx;
      const offsY = alea(maxy - f.maxy + f.miny) - f.miny;
      points = points.map(p => ({ x: p.x + offsX, y: p.y + offsY }));

      let tg = getBezierControlPoints(points);
      ac = new AnimatableCubic(points);
    } // createBezier1

    //------------------------------------------------------------------------
    function createBezier2() {
      let points = [];
      let ang = alea(m2PI);
      let c, s, rad;
      let maxAng = ang + m2PI * alea(3, 7); // 3 to 7 turns
      let sign = intAlea(2) ? -1 : 1;
      let krush = alea(0.5, 1);
      while (ang < maxAng) {
        c = Math.cos(ang);
        s = sign * krush * Math.sin(ang);
        rad = lRef * alea(0.2, 0.35);
        points.push({ x: c * rad, y: s * rad });
        ang += alea(mPI / 4, mPI / 3);
      } // while

      // now rotate the figure
      const orient = alea(m2PI);
      c = mcos(orient);
      s = msin(orient);
      points = points.map(p => ({ x: c * p.x - s * p.y, y: s * p.x + c * p.y }));
      pen = new Pen(orient + mPI / 2 + alea(-mPI / 4, mPI / 4));
      // find lowest and highest x and y coordinates
      const f = new FilterMinMax();
      points.forEach(p => f.filter(p));
      // calculate offset to translate points to visible area of screen
      const offsX = alea(maxx - f.maxx + f.minx) - f.minx;
      const offsY = alea(maxy - f.maxy + f.miny) - f.miny;
      points = points.map(p => ({ x: p.x + offsX, y: p.y + offsY }));

      let tg = getBezierControlPoints(points);
      ac = new AnimatableCubic(points);
    } // createBezier2
    //------------------------------------------------------------------------

    class Cubic {
      constructor(p0, p1, p2, p3) {
        this.p0 = p0;
        this.p1 = p1;
        this.p2 = p2;
        this.p3 = p3;
        this.roughLength1 = segLength(this.p0, this.p3);
        this.roughLength2 =
          segLength(this.p0, this.p1) +
          segLength(this.p1, this.p2) +
          segLength(this.p2, this.p3);
      }

      getLength() {
        const approx = 2;
        if (this.roughLength2 <= this.roughLength1 + approx)
          return this.roughLength2;
        let spl = this.split(0.5);
        return (
          new Cubic(...spl[0]).getLength() + new Cubic(...spl[1]).getLength()
        );
      }

      split(alpha) {
        let pa = lerp(this.p0, this.p1, alpha);
        let pb = lerp(this.p1, this.p2, alpha);
        let pc = lerp(this.p2, this.p3, alpha);

        let pd = lerp(pa, pb, alpha);
        let pe = lerp(pb, pc, alpha);

        let pf = lerp(pd, pe, alpha);

        return [
          [this.p0, pa, pd, pf],
          [pf, pe, pc, this.p3]
        ];
      }
    } // class Cubic
    //------------------------------------------------------------------------

    class AnimatableCubic {
      constructor(points) {
        const tg = getBezierControlPoints(points);
        let segment;

        this.segments = [];
        for (let k = 0; k < points.length - 1; ++k) {
          segment = new Cubic(points[k], tg[k][1], tg[k + 1][0], points[k + 1]);
          this.segments.push(segment);

          segment.len = segment.getLength();
          segment.cumul = (k == 0 ? 0 : this.segments[k - 1].cumul) + segment.len;
          //                    console.log(segment.cumul);
        }
      }

      draw(pos) {
        /* draws length from 0 to pos
                does nothing if pos <=0
                draws full curve if pos >= total length
                length evaluation is approximate..., and the interpollation
                strokeStyle and lineWidth must have been set before
                */
        let s, alpha, nseg, endp;
        if (pos <= 0) return;
        ctx.beginPath();
        ctx.moveTo(this.segments[0].p0.x, this.segments[0].p0.y);
        let kseg = 0;
        while (kseg < this.segments.length && pos >= this.segments[kseg].len) {
          s = this.segments[kseg];
          ctx.bezierCurveTo(s.p1.x, s.p1.y, s.p2.x, s.p2.y, s.p3.x, s.p3.y);
          endp = s.p3;
          pos -= s.len;
          ++kseg;
        }
        if (kseg < this.segments.length && pos > 0) {
          // partial final segment
          s = this.segments[kseg];
          alpha = pos / s.len; // I know this is not correct - but it's fine for my purpose
          nseg = s.split(alpha)[0];
          ctx.bezierCurveTo(
            nseg[1].x,
            nseg[1].y,
            nseg[2].x,
            nseg[2].y,
            nseg[3].x,
            nseg[3].y
          );
          endp = nseg[3];
        }
        ctx.stroke();
        pen.setAt(endp.x, endp.y);
      } // draw
    } // class AnimatableCubic

    //------------------------------------------------------------------------

    let animate;

    {
      // scope for animate

      let animState = 0;
      let tInit;

      animate = function (tStamp) {
        let message;
        let lnDraw;
        message = messages.shift();
        if (message && message.message == 'reset') animState = 0;
        if (message && message.message == 'click') animState = 0;
        window.requestAnimationFrame(animate);

        switch (animState) {
          case 0:
            if (startOver()) {
              ++animState;
              tInit = tStamp;
            }
            break;

          case 1:
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, 0, maxx, maxy);
            lnDraw = (((tStamp - tInit) * lRef) / 1000) * speed; //scale speed to lRef
            ac.draw(lnDraw);
            if (lnDraw > ac.segments.at(-1).cumul) {
              tInit = tStamp;
              ++animState;
            }
            break;

          case 2:
            if (tStamp - tInit > 2000) animState = 0; // restart after 1s
            break;
        } // switch
      }; // animate
    } // scope for animate

    //------------------------------------------------------------------------
    //------------------------------------------------------------------------

    function startOver() {
      // canvas dimensions

      maxx = window.innerWidth;
      maxy = window.innerHeight;
      lRef = mmin(maxx, maxy);

      canv.width = maxx;
      canv.height = maxy;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, maxx, maxy);

      if ((toggle = !toggle)) {
        createBezier1();
        speed = 1;
      } else {
        createBezier2();
        speed = 2;
      }

      ctx.lineWidth = 3;
      ctx.strokeStyle = pen.color;

      return true;
    } // startOver

    //------------------------------------------------------------------------

    function mouseClick(event) {
      messages.push({ message: 'click' });
    } // mouseClick

    //------------------------------------------------------------------------
    //------------------------------------------------------------------------
    // beginning of execution

    {
      canv = document.createElement('canvas');
      canv.style.position = 'absolute';
      document.body.appendChild(canv);
      ctx = canv.getContext('2d');
    } // CANVAS creation
    {
      penCanv = document.createElement('canvas');
      penCanv.style.position = 'absolute';
      document.body.appendChild(penCanv);
      penCtx = penCanv.getContext('2d');
    } // CANVAS creation

    canv.addEventListener('click', mouseClick);
    penCanv.addEventListener('click', mouseClick);
    messages = [{ message: 'reset' }];
    requestAnimationFrame(animate);
  }, []);

  return <div className='background-effect'></div>;
};
