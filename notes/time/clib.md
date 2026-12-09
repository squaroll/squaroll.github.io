---
title: C和C++常用库函数（防忘）
date: 2024-11-02 12:23:40
tags: 语法
---

# <stdio.h>
## 标准输入输出
>用C语言使用标准输入输出需要包含<stdio.h>
用C++时还可以用iostream代替

int scanf(...)
>返回正确输入的参数的个数 
不会死循环的循环输入，用于读取文件
>```cpp
while(scanf("%d",&n)!=EOF){ //EOF: End Of File ，文件末尾会有的标志，本质是-1
    ... //或者把!=EOF换成==1
}
>```
按Ctr+C或者Ctr+Z+Enter结束输入

int printf(...)
>返回打印字符（包括不可见的字符如空格和换行符）的个数，
如果有输入错误则返回一个负值

### 常用格式占位符
%d 整数
%ld 长整型 
%f 浮点数
%lf 双精度double类型浮点数 
%e 用科学计数法表示的浮点数，指数部分的e小写
%E 用科学计数法表示的浮点数，指数部分的E大写 
>默认情况（没有指定输出宽度时）下小数点后输出6位，指数占4位
>例：printf("%e",123.456);
>输出"1.234560e+02"

%c 字符
%o 八进制整数
%x 十六进制整数
%u 无符号十进制整数
%p 指针
%s 字符串
>使用字符指针给定字符串的初始位置
>```cpp
char q[n];
char* p=q;
printf("%s",p);
printf("%s",q);
printf("%s",&q[0]);
//这三个printf 等价
>```
>使用scanf时从初始位置一直读取，读到空字符null（'\0'）或者空白字符时结束
>（读取后不存入数据且仍留在缓冲区里）
>>空字符(Null character)是ASCII码为0的字符，缩写为NUL，通常作为结束符出现，也可以写作\0
>>输入字符串时scanf自动在末尾加上\0
>>另：NUL和NULL不是一个意思，虽然它们值都等于0，但前者表示'\0'这个字符常量，后者表示一个值为0的空指针，且定义NULL的头文件是另一个，而NUL没有被定义，所以不能直接用
>
>因此它不适用于包含空格或换行符制表符的字符串输入


### 标志
**右对齐**  在%后加数字最小宽度
```cpp
printf("%2d",2);//输出"_2"，用空格补齐
printf("%02d",2);//输出"02"，用0补齐
```
如果要打印的位数小于最小宽度，则在前面补足；如果大于最小宽度，则打印所有的数字，不会截断
**左对齐** 类似于右对齐，只是在%后还要加-
```cpp
printf("%-2d",2);
//输出为 "2_" （2后面加了1个空格，好像不能用0补齐？）
```

对于浮点数，上述两种表示方法都会让它在最后一位后面补零，使总长度（包括小数点）不小于最小宽度
但补零一般都用"."来控制小数部分位数
例：
```cpp
printf("%8lf",0.345);
printf("%-8lf",0.345);
printf("%.8lf",0.345);
//前两行都输出 "0.345000"
//第三行输出 "0.34500000"
```
对于字符串，"."的用法和整数的"-"相似
还多了一个"*"的用法
例：
```cpp
printf("%*s",4,"abc"); //至少输出4个字符，如果少于则在左边补空格，这里输出"_abc"（_表示空格）
printf("%.*s",2,"abc"); //最多输出2个字符，超出的部分会截断，这里输出"ab"
printf("%*.*s",5,2,"abc"); //第一个*表示总共至少输出5个字符，第二个*表示总共最多输出所给字符串的2个字符
//混合的结果就是输出"___ab"，在ab前面补了三个空格
```


### 常用转义字符

%% "%"
\n 换行
\r 回车，将当前位置移到本行开头
\t 水平制表符（=tab键）
\\ "\"
\' "'"
\" """
\0 空字符NUL
\a 响铃 


* * *
char* gets()
>读取一行字符串，只会在遇到\n时才停止，
因为它不检查输入字符的个数，容易造成溢出等问题，所以早就被ban了

int puts(char* s)
>虽然gets不能用了，但puts还活得好好的
只能输出一行，并且会在字符串后自动添加换行符
返回值为字符串长度（包括末尾的\0），如果发生错误则返回EOF

int getchar(void)
>只读取缓存区的一个字符，返回值为该字符的ASCII码值，读取失败时返回EOF
接受空格符和换行符，所以有时可能误读了前面残留的\n，这时就得提前清空缓存区

int putchar(char c)
>返回值为该字符的ASCII码值

## 文件操作
>FILE 是一种数据类型，是预定义的一个struct，用于管理文件流
常见的有stdin,stdout,stderr等
FILE* 是指向FILE类型数据的指针

FILE* freopen(const char* path,const char* mode,FILE* stream)
>把原先的标准流文件（stdin（默认为键盘）,stdout（默认为屏幕）,stderr（默认为屏幕））
重定向到由path指定的文件中
返回值为path所指定文件的指针，若重定向失败则返回NULL（空指针，0）

**mode模式：**
"r" read，只读，文件必须存在
"w" write，创建一个只能写入的空文件，若文件名已存在，则删除原有文件的内容
"a" append，追加，若文件不存在则创建文件
"r+"    打开一个已存在的文件，可读也可写
"w+"    创建一个用于读写的空文件
"a+"    读取+追加

int fclose(FILE* stream);
>关闭stream流，如果成功则返回0，如果失败则返回EOF（-1）

```cpp
freopen("file1.txt","r",stdin);
//将输入重定向到file1这个文件，从file1中读取数据
freopen("file2.txt","w",stdout);
//将输出重定向到file2这个文件中，将数据输出到file2中
fclose(stdin);//关闭重定向输入
fclose(stdout);//关闭重定向输出

//或者这样写
FILE* f1,f2;
f1=freopen("file1.txt","r",stdin);
f2=freopen("file2.txt","w",stdout);
fclose(f1);
fclose(f2);
```

# iostream
>不知道为什么在iostream两边加上<>，网站上它就显示不出来了……

>是C++的标准库而不是C的
要加 using namespace std;

cin>>
>读到空白字符就停止输入，且既不读入也不在缓冲区清除该空白字符
特殊地，如果还没读入数据就遇到空白字符，则忽略并清除它们，然后继续读取

cin.getline(char* s,int n,char c)
>只读一行，读取到换行符后就结束
（不将换行符读入数据，但会在缓冲区中清除掉这个换行符）
s表示接收字符串的变量
n表示字符个数（超出时会截断）
c可写可不写，表示（在一行内）遇到c就结束输入，省略情况下默认为'\0'

getline(cin,string s)
>搭配另一个头文件<string.h>使用
和上面那个读取方式类似
可以用它读取带空格的一整行

## 其他

sizeof ( ) 返回在内存中所占的存储空间，单位是字节 byte
>是单目运算符，不是函数哦
>```cpp
int a = 1 ; double b = 1 ;
int arr [ ] = { 1 , 2 , 3 }
char str [ ] = "hello" ;
printf("%d %d %d %d" , sizeof(a), sizeof(b), sizeof(arr), sizeof(str) );
//输出为 : 4 8 12 6
//计算数组存储空间时：3（元素个数；int类型数据数量）*4（每个int类型数据所占字节）=12
//计算字符串时：5+1（使用“ ”表示字符串时会自动在最后面加上 '\0'（或者说是NULL））=6
>```
>返回值类型为 size_t 类型，好像新标准以来就得用%zd不能用%d了……？
>在不同的机器上它实际上的类型可能各不相同
>总之用%d没问题的话就用%d，否则就试试%zd或者%lu
>对结构体使用sizeof的过程意外地很复杂
>涉及到一点硬件方面的东西
>就结果而言，返回的是和你手算加出来的那个数最接近的结构体中最长字段长度的整数倍
>```cpp
struct a{
        char x ; //sizeof( x )  为1
        short y ; //sizeof( y ) 为2
        int z ; //sizeof( z ) 为4
  }
//sizeof( a )返回的是8，不是7
//算出的是7，而结构体中最长字段为（int）4，所以结果为最接近的4的整数倍，8
>```
>这就是字节对齐，更详细的我暂时懒得深究了orz

# <conio.h>
int getch(void)
>和getchar类似，只读单个字符，并返回该字符的ASCII码值
但不使用缓冲区，直接从键盘获取，不用按回车，即输即取
不会回显

int getche(void)
>和getch的唯一区别是getche会回显
我猜最后那个e是echo的缩写？

# <string.h>

><string.h>是C标准库中的头文件
而`<string>`是C++里面的
所以和string类型不相关

size_t  无符号整数类型，用于作为某些库函数的返回值的数据类型
>我实在不明白为什么不直接用unsigned int呢

NULL 空指针常量的值
>没有包含这个库文件的时候不能直接用

size_t strlen ( const char* str )
返回字符串str的长度，不包括 '/0'
>```cpp
char str[50] = "hello" ， str2[ ] = "hello" ;
printf( "%d %d %d %d" , sizeof( str ) , strlen( str ) , sizeof( str2 ) , strlen( str2 ) ) ;
//输出为：50 5 6 5
>```

void* memcpy (void* str1 , const void* str2 , size_t n )
从 str2 指向的内存块复制 n 个字节到 str1 
>memery copy 的缩写
注意是字节而非字符或者其他的什么，因此通常用sizeof( )函数
例： memcpy( arr2 , arr1 , sizeof( arr1 ) ) ; 

void* memset( void *str , int c , size_t n )
将指定的值 c 复制到 str 所指向的内存块的前 n 个字节中
第三项可以省略，此时为复制到 str 所指向的内存块的所有字节中
>非常常用，因为懒得写for循环给数组赋值（
>但要注意它是按字节设值的，而且还是只看二进制赋值，根本不管数组里实际是什么类型的呢（摊手）
>所以通常只能用它赋0或者-1（-1的二进制码所有位都为1）,详细原因懒得写了（

char* strcat( char* str1 , const char* str2 )
把str2指向的字符串追加到str1所指向的字符串的末尾
>仅str1字符串改变，str2字符串不会有改动

int strcmp( const char* str1 , const char* str2 )
将 str1 指向的字符串和 str2 指向的字符串进行比较
若str1 < str2，返回值<0
若str1 = str2，返回值=0
若str1 > str2，返回值>0
>string compare的缩写
>比较规则是按照字典序逐个字符比较

下面这些应该都比较好用但我还真没用过（

char* strchr( const char* str , int c )
查找字符串str中字符c第一次出现的位置，并返回该位置
如果没找到，就返回 NULL

char* strstr( const char* str1 , const char* str2 )
查找字符串str1中字符串str2（不包括 '/0' ）第一次出现的位置

# algorithm

>是C++中的标准库
>以下的程序都默认在开头加了using namespace std;
>否则这些函数用的时候都得在前面加个 std::

sort( container.begin( ) , container.end( ) , compare_function )
对容器中的元素进行排序
>第三项用于自定义排序方式，省略时表示按数据的大小从小到大排序
>虽说被诟病已久（）但在时间限制没有很苛刻的情况下还是相当好用的
>何况它时间复杂度是O(NlogN)，和快排不是差不多吗，为啥oier都这么青睐快排啊（恼）


