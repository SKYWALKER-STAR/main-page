#!/bin/bash

for i in `cat $1`
do
		curl -XPUT 'http://application:password@localhost:9200/'$i'/_settings?pretty' -H 'Content-Type: Application/json' -d '

		{
			"index" : {
					"number_of_replicas": 0
			}
		}'
done
