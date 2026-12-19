import type {Parameters} from '../parameters/definitions'
export const builtIn:Record<string,Partial<Parameters>>={
Default:{},
'Fine lines':{width:.75,half:14,bloom:false,palette:'Ice',count:6},
Phosphor:{palette:'P1 Green',half:5,strength:1.6,threshold:.2,dots:'Hidden'},
Spectrum:{palette:'Turbo',cycle:.07,rotate:true,half:6,count:18},
Vortex:{curl:9,centering:4,zooming:true,zoom:-.09,palette:'Violet',half:9,count:25},
Mist:{palette:'Blue',spreading:true,diffusion:15,width:6,half:10,count:45,radius:35,dots:'Hidden',threshold:.1},
Amber:{palette:'P3 Amber',half:7,width:2,strength:1.3},
Feedback:{rotate:true,rotation:-.3,zooming:true,warping:true,warp:55,palette:'Hsv',half:8,cycle:.03,count:22},
Scatter:{momentum:0,curl:0,centering:0,mu:.7,palette:'Twilight',reverse:true,half:5}
}
