#!/bin/bash

for i in `cat $1`
do
	curl -XPOST 'http://application:password@localhost:9200/'$i'/_close'
done
