---
title: 网络流算法
date: 2023-07-11 17:11:34
tags: 算法
mathjax: true
---

## 网络流
暑假培训Day3笔记

大概有三种选择
### Ford-Fulkerson 算法 （朴素增广路算法）
给每条边添加一个反向边用于“反悔”，反向边流量初始为0

每次从起点到重点DFS找一条有流量的道路，然后增广这条路

复杂度与流量有关

### EK 算法（BFS找增广路）
每次找一条最短路径增广
复杂度 $ O(VE^2) $


### Dinic算法
更常用，也更快

BFS先分层，然后DFS进行多路增广最短路径

（当前弧优化，一条边增广一次后就不会再次增广了，所以下次增广时不需要再考虑这条边，直接继续下一条了）

然后BFS和DFS轮流迭代

在二分图中 $ O(VE^{0.5}) $ 

一般图中$ O(V^{2E}) $,通常跑的非常快



老师给的板子

```cpp
namespace Dinic{
	#define N 100005
	#define M 300005
	#define INF 0x3f3f3f3f
	struct edge{
		int flow,t,next;
	}e[M];int ecnt,head[N];
	void addedge(int f,int t,int fl){
		e[++ecnt]=(edge){fl,t,head[f]};head[f]=ecnt;
		e[++ecnt]=(edge){0,f,head[t]};head[t]=ecnt;
	}
	//----------------
	int S,T;
	int dis[N],cur[N];
	bool BFS(){ // 按距离分层 
		memset(dis,0x3f,sizeof(dis));
		dis[S]=0;queue<int> que;que.push(S);
		while(!que.empty()){
			int u=que.front();que.pop();
			for(int i=head[u];i;i=e[i].next){ // 遍历出边 
				if(e[i].flow!=0&&dis[e[i].t]==0x3f3f3f3f){ // 如果这条路还有流量，并且没访问过另一个点 
					dis[e[i].t]=dis[u]+1,que.push(e[i].t);
				}
			}
		}
		return dis[T]!=INF; // 看看终点T能不能到 
	}
	
	int DFS(int u,int a){ // Dinic 多路增广， u是当前点，a是有多少流量可于到达这个点 
		if(u==T||a==0) return a; // 到了 or 没流量了 
		int ret=0; // 返回从当前点能增广到 T 的总流量 
		for(int &i=cur[u];i;i=e[i].next){ // 遍历边表, 当前弧 &i = cur[u] 
			if(e[i].flow==0||dis[e[i].t]!=dis[u]+1) continue; // 边上没流量 or 不是最短路 
			int f=DFS(e[i].t,a<e[i].flow? a:e[i].flow); // DFS(e[i].t, min(a,e[i].flow));
			if(f){ // 如果我们找到了增广路，并且流了f的流量 
				e[i].flow-=f;e[i^1].flow+=f; // 调整剩余容量和反向边 
				ret+=f;a-=f; // 返回值多了f，还能增广的总流量a少了f 
				if(a==0) return ret; // 流量预算a，用完了 
			}
		}
		return ret;
	}
	int work(int S1,int T1){
		S=S1,T=T1; // S是源点 T是汇点 
		int ret=0;
		while(BFS()){ // BFS 构建按照距离分层的图 
			memcpy(cur,head,sizeof(cur)); // 重置当前弧 
			ret+=DFS(S1,INF); // 试图增广 
		}
		return ret;
	}
	void initialize(){ // 初始化 
		ecnt=1;memset(head,0,sizeof(head));
	}
	#undef N
	#undef M
	#undef INF
}
```

## 例题
[模板题](https://www.luogu.com.cn/problem/P3376)

```cpp
#include<bits/stdc++.h>
using namespace std;
#define N 220
#define M 10010
#define INF 0x3f3f3f3f
#define LL long long
struct edge{
	LL flow;int t,next;
}e[M];
int ecnt,head[N],cur[N];
void addedge(int f,int t,LL fl){
	e[++ecnt]=(edge){fl,t,head[f]};head[f]=ecnt;
	e[++ecnt]=(edge){0,f,head[t]};head[t]=ecnt;
}
int S,T;
LL dis[N];
bool BFS(){
	memset(dis,-1,sizeof(dis));
	dis[S]=0;queue<int> que;que.push(S);
	while(!que.empty()){
		int u=que.front();que.pop();
		for(int i=head[u];i;i=e[i].next){
			if(e[i].flow!=0&&dis[e[i].t]==-1){ 
				dis[e[i].t]=dis[u]+1,que.push(e[i].t);
			}
		}
	}
	return dis[T]!=-1; 
}
LL DFS(int u,LL a){ 
	if(u==T||a==0) return a; 
	LL ret=0; 
	for(int &i=cur[u];i;i=e[i].next){ 
		if(e[i].flow==0||dis[e[i].t]!=dis[u]+1) continue; 
		int f=DFS(e[i].t,a<e[i].flow? a:e[i].flow); 
		if(f){ 
			e[i].flow-=f;e[i^1].flow+=f; 
			ret+=f;a-=f; 
			if(a==0) return ret; 
		}
	}
	return ret;
}
LL work(){
	LL res=0;
	while(BFS()){
		memcpy(cur,head,sizeof(cur));
		 res+=DFS(S,INF); 
	}	
	return res;	
} 
int main(){
	ecnt=1;memset(head,0,sizeof(head));
	int n,m,u,v;LL w;
	cin>>n>>m>>S>>T;
	for(int i=1;i<=m;i++){
		scanf("%d%d%lld",&u,&v,&w);
		addedge(u,v,w);
	}
	cout<<work();
	return 0;
}
```


