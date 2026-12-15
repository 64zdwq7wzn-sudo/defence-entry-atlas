/* Hand-drawn silhouettes for the three services. No text, no frames.
   tank: Arjun-style main battle tank, side view, facing right (viewBox 0 0 240 96)
   sub:  Kalvari (Scorpene)-class submarine, side view, facing right (viewBox 0 0 260 72)
   jet:  Tejas-style tailless delta, seen from below, nose right (viewBox 0 0 200 140)
   Each drawing has a body (.vb) and a few detail strokes (.vd) drawn in the ground colour. */
const VEH={
tank:{w:240,h:96,body:
 /* track run */ '<path d="M26 62H204q10 0 13 8l-5 13q-4 8-13 8H36q-9 0-13-8l-5-11q-2-10 8-10z"/>'+
 /* hull, side skirt, sloped glacis */ '<path d="M14 50l6-8H176l28 12-2 8-5 12H22l-8-12z"/>'+
 /* turret: stowage bustle at the rear, sloped front */ '<path d="M52 41l-1-8q0-4 5-5l24-5H136l24 8 2 10-6 1z"/>'+
 /* mantlet */ '<path d="M159 29h9v12h-9z"/>'+
 /* 120 mm gun: thermal sleeve, fume extractor, barrel, muzzle reference */ '<path d="M167 32h28v6h-28z"/><rect x="193" y="30.5" width="12" height="9" rx="4"/><path d="M204 33.4h34v3.2h-34z"/><path d="M234 30h4v3.6h-4z"/>'+
 /* gunner sight, commander cupola, MG */ '<path d="M96 24v-6h14v6z"/><path d="M118 23v-7q0-2 2-2h10q2 0 2 2v7z"/><path d="M124 14.5h24v2h-24z"/>'+
 /* smoke dischargers */ '<path d="M142 28l9-3.5 1.2 3-9 3.5z"/>'+
 /* antenna */ '<path d="M62 28L56 2l1.4-.3 6.2 26z"/>',
 det:
 '<path d="M22 63h178"/><path d="M52 52v20M92 52v20M132 52v20M172 52v20"/><path d="M60 33h96"/>'+
 '<circle cx="40" cy="81" r="7"/><circle cx="64" cy="81" r="7"/><circle cx="88" cy="81" r="7"/><circle cx="112" cy="81" r="7"/><circle cx="136" cy="81" r="7"/><circle cx="160" cy="81" r="7"/><circle cx="184" cy="81" r="7"/><circle cx="24" cy="75" r="4.5"/><circle cx="204" cy="74" r="4"/>'},
sub:{w:260,h:72,body:
 /* pressure hull: round bow, long parallel body, tapering stern */ '<path d="M22 44c18-6 44-10 74-10h138c12 0 22 5 22 12s-10 12-22 12H96c-30 0-56-4-74-10z"/>'+
 /* sail */ '<path d="M164 35l3-22q1-5 6-5h22q5 0 6 5l2 22z"/>'+
 /* masts */ '<path d="M175 8V-1h2.6v9z"/><path d="M183 8V2h2.6v6z"/><path d="M190 8V-3h1.8v11z"/>'+
 /* X-form stern planes */ '<path d="M44 41L30 27h7l17 12z"/><path d="M44 49L30 63h7l17-12z"/>'+
 /* propeller */ '<path d="M14 37q4-1 6 1v12q-2 2-6 1z"/><path d="M19 42h5v4h-5z"/>',
 det:'<path d="M60 40h168"/><path d="M172 18h24"/><path d="M98 52h4M118 52h4M138 52h4M158 52h4M178 52h4M198 52h4"/>'},
jet:{w:200,h:140,body:
 /* nose, fuselage with side intakes, cranked delta wing, nozzle */ '<path d="M199 70c-8-1-20-2.6-32-4.2l-24-3.4-12-1.8-38-17-41-29.6h-12l-3 45-14 1.6-6 2.4-3 3v6l3 3 6 2.4 14 1.6 3 45h12l41-29.6 38-17 12-1.8 24-3.4c12-1.6 24-3.2 32-4.2z"/>'+
 /* pitot */ '<path d="M197 69.4h3v1.2h-3z"/>',
 det:'<path d="M22 70h44"/><path d="M42 21v36M42 83v36"/><ellipse cx="164" cy="70" rx="12" ry="3.2"/>'}
};
const vehSvg=(k,label,cls)=>{const v=VEH[k];return '<svg viewBox="0 '+(k==="sub"?-4:0)+' '+v.w+' '+(v.h+(k==="sub"?4:0))+'" class="veh-art v-'+k+(cls?" "+cls:"")+'"'+(label?' role="img" aria-label="'+label+'"':' aria-hidden="true"')+'><g class="vb">'+v.body+'</g><g class="vd">'+v.det+'</g></svg>';};
