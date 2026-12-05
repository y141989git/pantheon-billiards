// WPA 9-foot nominal playing surface; independent coordinate scale from pyramid.
export const poolEquipment=Object.freeze({length:2540,width:1270,diameter:57.15,corner:114.3,side:127,diamond:317.5,rail:165,cushion:50.8});
export const poolField=Object.freeze({x:52,y:53,w:684,h:342});
export const poolScale=poolField.w/poolEquipment.length,poolRadius=poolEquipment.diameter*poolScale/2;

