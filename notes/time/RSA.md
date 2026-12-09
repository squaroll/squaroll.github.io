---
title: RSA
date: 2025-02-28 23:46:04
tags: ctf
---
# 

# RSA常见攻击方式

## Elementary Attacks
### 共模攻击(Common Modulus 重复使用模数N)

$ (N,e_1),(N,e_2) $ 分别是 Alice 和 Bob 所持有的公钥，$ d_1,d_2 $ 分别是对应的私钥

#### 1
已知 $ c_1=encrypt(N,e_1,m) c_2=encrypt(N,e_2,m) $

若互素，$ gcd(e_1,e_2)=1 $

求出 $ e_1*s_1+e_2*s_2=1 $ 的一组解，则 $ m=e_1^{s_1}*e_2^{s_2} $

证明：
$ c_1^{s_1}*c_2^{s_2}=m^{d_1*s_1}*m^{d_2*s_2}=m^{d_1*s_1+d_2*s_2}\equiv m \pmod N $

```python
import gmpy2
s, s1, s2 = gmpy2.gcdext(e1,e2)
m=pow(c1,s1,n)*pow(c2,s2,n)%n
```
若不互素：
求出 $ e_1*s_1+e_2s_2=gcd(e_1,e_2) $的一组解

$ c_1^{s_1}*c_2^{s_2}=m^{gcd(e_1,e_2)}\pmod N $

```python
import gmpy2
t, s1, s2 = gmpy2.gcdext(e1, e2)
m = gmpy2.iroot(pow(c1, s1, n)*pow(c2, s2, n) % n, t)[0]
```

#### 2


### Blinding 盲签名
Marvin 本来想要 Bob 给消息 M 签名，但 Bob 不签

所以他随机取数 r ，计算$ M'=r^eM $，现在 Bob 给 M' 签了名：$ S'\equiv (M')^d \pmod N $

可计算得到 M 的签名 $ S=(S')/r $

验证：
$ S^e=(S')^e/r^e\equiv (M')^{ed}/r^e\equiv (M')/r^e\equiv M \pmod N $

## Low Private Exponent 私钥过小


## Low Public Exponent  公钥过小
### Coppersmith

--------------------------------
一些示例
--------------------------------
## dp泄露
dp的定义为：

$ dp \equiv d \mod （p-1） $

dp包含了 d 和 p 的某种关系，一般情况下只要求出了它，就能顺带求出其他的值
证明如下：

已知 $ dp \equiv d \mod (p-1),de \equiv 1 \mod (p-1)(q-1) $

故 $ dp*e \equiv de \mod (p-1),de=k_1(p-1)(q-1)+1 $

$ dp*e=k_2(p-1)+de=k_2(p-1)+k_1(p-1)(q-1)+1=(p-1)K+1 $

而 $ 0<=dp< p-1 $

则 $ 0< K< e $

只需要遍历 K 的值，找出一个刚好能除出来一个整数的值就行了
同时检查一下找出的 p 能否整除 n

```python
#已知dp的情况下：
for K in range(1,e) :
    if (dp*e-1)//K==0 :
        p=(dp*e-1)//K
        if n%p==0 :
            q=n//p
            phi=(p-1)*(q-1)
            d=gmpy2.inverse(e,phi)
            flag=pow(m,d,n)
```

## e超小
如果 e 特别小，就直接遍历 n 然后乘方
gmpy2里的iroot会返回一个元组(root,exact)，root为计算得到的方根，exact为true或false，表示计算是否精确
可以用来判断结果是否为整数

```python
e=3
k=0
while True:
    flag=gmpy2.iroot(k*n+c,e)
    if m[1]==0 :
        print(flag)
```



