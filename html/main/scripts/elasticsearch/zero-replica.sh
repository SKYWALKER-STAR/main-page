#!/bin/bash

curl -XPUT 'http://application:password@localhost:9200/'$1'/_settings?pretty' -H 'Content-Type: Application/json' -d '

{
	"index" : {
			"number_of_replicas": 0
	}
}'
	
