; Athena DSL highlighting

(comment) @comment

; Sections and blocks
[
  "DEPLOYMENT-ID"
  "VERSION-ID"
  "ENVIRONMENT"
  "SERVICES"
  "SECTION"
  "SERVICE"
  "END"
] @keyword

; Directives
[
  "NETWORK-NAME"
  "VOLUME"
  "IMAGE-ID"
  "PORT-MAPPING"
  "ENV-VARIABLE"
  "COMMAND"
  "VOLUME-MAPPING"
  "DEPENDS-ON"
  "HEALTH-CHECK"
  "RESTART-POLICY"
  "RESOURCE-LIMITS"
  "BUILD-ARGS"
  "BUILD-CONTEXT"
  "REPLICAS"
  "UPDATE-CONFIG"
  "SWARM-LABELS"
] @function

; Options inside a directive
[
  "TO"
  "CPU"
  "MEMORY"
  "DRIVER"
  "ATTACHABLE"
  "ENCRYPTED"
  "INGRESS"
  "PARALLELISM"
  "DELAY"
  "MONITOR"
  "FAILURE-ACTION"
  "MAX-FAILURE-RATIO"
] @operator

[
  (network_driver)
  (protocol)
  (volume_option)
  (restart_value)
  (failure_action)
] @constant

(boolean) @boolean

(service name: (identifier) @type)
(deployment_id (identifier) @type)
(depends_on (identifier) @type)
(network_name (identifier) @variable)
(volume_def (identifier) @variable)
(kv_pair key: (identifier) @property)

(string) @string
(template_var) @string.special

[
  (number)
  (decimal)
  (duration)
  (version)
] @number

["(" ")"] @punctuation.bracket
["," "="] @punctuation.delimiter
