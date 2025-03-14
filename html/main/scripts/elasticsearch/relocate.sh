#!/bin/bash


#curl -XGET "http://application:password@localhost:9200/_cluster/settings"
#exit

curl -XPUT "http://application:password@localhost:9200/_cluster/settings" -H 'Content-Type: Application/json' -d '{
  "transient" : {
    "cluster.routing.allocation.enable" : "all",
    "cluster.routing.rebalance.enable" : "all"
  }
}'
