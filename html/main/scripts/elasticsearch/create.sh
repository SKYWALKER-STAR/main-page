#!/bin/bash

curl -XPUT 'http://application:password@localhost:9200/'$1'?pretty' -H 'Content-Type: Application/json' -d '

{

	"settings" : {
		"index" : {
			"number_of_shards": 1,
			"number_of_replicas": 1
		}
	}
}'
	
