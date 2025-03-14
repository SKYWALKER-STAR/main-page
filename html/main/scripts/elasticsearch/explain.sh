#!/bin/bash
curl -XPOST 'http://application:password@localhost:9200/_cluster/allocation/explain?pretty' -H 'Content-Type: Application/json' -d '
{
"index": "'$1'",
"shard": '$2',
"primary": true
} '
