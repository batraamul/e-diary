// evaluates smooth shapes on a grid: sdf prims.txt out.raw nx ny nz x0 y0 z0 step
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
typedef struct { int op,type; float k,p[24],bc[3],br; } P;
static P *L; static int N;
static inline float smin(float a,float b,float k){ if(k<=0) return a<b?a:b; float h=k-fabsf(a-b); if(h<0) h=0; h/=k; return (a<b?a:b)-h*h*k*.25f; }
static inline float ev(const P*q,float x,float y,float z){ const float*p=q->p;
  switch(q->type){
  case 0:{ float dx=x-p[0],dy=y-p[1],dz=z-p[2]; const float*m=p+6; float a=m[0]*dx+m[1]*dy+m[2]*dz,b=m[3]*dx+m[4]*dy+m[5]*dz,c=m[6]*dx+m[7]*dy+m[8]*dz; float u=a/p[3],v=b/p[4],w=c/p[5]; float k0=sqrtf(u*u+v*v+w*w); u/=p[3];v/=p[4];w/=p[5]; float k1=sqrtf(u*u+v*v+w*w); if(k1<1e-9f) return -fminf(p[3],fminf(p[4],p[5])); return k0*(k0-1)/k1; }
  case 1:{ float bx=p[3]-p[0],by=p[4]-p[1],bz=p[5]-p[2],ax=x-p[0],ay=y-p[1],az=z-p[2]; float l=bx*bx+by*by+bz*bz; float t=l>0?(ax*bx+ay*by+az*bz)/l:0; t=t<0?0:t>1?1:t; float dx=ax-bx*t,dy=ay-by*t,dz=az-bz*t; return sqrtf(dx*dx+dy*dy+dz*dz)-(p[6]+(p[7]-p[6])*t); }
  case 2:{ float dx=x-p[0],dy=y-p[1],dz=z-p[2]; const float*m=p+6; float a=m[0]*dx+m[1]*dy+m[2]*dz,b=m[3]*dx+m[4]*dy+m[5]*dz,c=m[6]*dx+m[7]*dy+m[8]*dz; float q0=sqrtf(a*a+b*b)-p[3]; float th=atan2f(b,a),ph=atan2f(c,q0); float r=p[4]*(1+p[5]*sinf(p[15]*th+p[16]*ph)); return sqrtf(q0*q0+c*c)-r; }
  case 3:{ float dx=x-p[0],dy=y-p[1],dz=z-p[2]; const float*m=p+6; float a=fabsf(m[0]*dx+m[1]*dy+m[2]*dz)-p[3]+p[15],b=fabsf(m[3]*dx+m[4]*dy+m[5]*dz)-p[4]+p[15],c=fabsf(m[6]*dx+m[7]*dy+m[8]*dz)-p[5]+p[15]; float o=sqrtf((a>0?a*a:0)+(b>0?b*b:0)+(c>0?c*c:0)); float i=fmaxf(a,fmaxf(b,c)); return o+(i<0?i:0)-p[15]; }
  case 4: return p[0]*x+p[1]*y+p[2]*z-p[3];
  } return 1e9f; }
int main(int c,char**v){ FILE*f=fopen(v[1],"r"); fscanf(f,"%d",&N); L=calloc(N,sizeof(P)); for(int i=0;i<N;i++){ int n; fscanf(f,"%d %d %f %f %f %f %f %d",&L[i].op,&L[i].type,&L[i].k,&L[i].bc[0],&L[i].bc[1],&L[i].bc[2],&L[i].br,&n); for(int j=0;j<n;j++) fscanf(f,"%f",&L[i].p[j]); } fclose(f);
  int nx=atoi(v[3]),ny=atoi(v[4]),nz=atoi(v[5]); float x0=atof(v[6]),y0=atof(v[7]),z0=atof(v[8]),h=atof(v[9]); float*o=malloc(sizeof(float)*(size_t)nx*ny*nz);
  #pragma omp parallel for schedule(dynamic,4)
  for(int k=0;k<nz;k++) for(int j=0;j<ny;j++) for(int i=0;i<nx;i++){ float x=x0+i*h,y=y0+j*h,z=z0+k*h,d=1e6f; for(int q=0;q<N;q++){ const P*s=L+q; if(s->br>0){ float dx=x-s->bc[0],dy=y-s->bc[1],dz=z-s->bc[2]; float lb=sqrtf(dx*dx+dy*dy+dz*dz)-s->br; if(s->op==0){ if(lb>d+s->k&&lb>0) continue; } else if(s->op==1){ if(-lb<d-s->k) continue; } } float e=ev(s,x,y,z); if(s->op==0) d=smin(d,e,s->k); else if(s->op==1) d=-smin(-d,e,s->k); else d=-smin(-d,-e,s->k); } o[((size_t)k*ny+j)*nx+i]=d; }
  f=fopen(v[2],"wb"); fwrite(o,4,(size_t)nx*ny*nz,f); fclose(f); return 0; }
