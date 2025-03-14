#!/bin/bash

array=(0 1 2 3 4 5 6)
num=${#array[*]}

array_node=(1 2 3 4 5 6 7)
num_node=${#array[*]}

let flag=0
curl -XDELETE 'http://application:password@localhost:9200/'$1''
